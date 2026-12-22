import { useForm, type Resolver, type UseFormRegister } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect, useRef, useState } from 'react';
import { ErrorMark, Field, describedBy, track } from './Contact';
import {
  dimensions, questionId, questionIds, scale, sizes, roles, goals, timelines,
  scoreAssessment, summarizeForLead,
} from '../data/assessment.mjs';
import '../styles/contact.css';
import '../styles/assessment.css';
import { outcomeOrigin, captureLeadContext, toPayload } from '../lib/lead-context.mjs';

// Five question steps (one per dimension), then context and contact. Questions come first and
// contact details are the gate before results. Scoring is deterministic and runs here; the
// answers are sent to the team through the existing contact form service.

const NOTE_MAX = 1500;
const answerError = { error: 'Choose one answer' };
const pick = (list: readonly { value: string }[], message: string) =>
  z.enum(list.map((o) => o.value) as [string, ...string[]], { error: message });

const schema = z.object({
  ...Object.fromEntries(questionIds.map((id) => [id, z.enum(['0', '1', '2', '3'], answerError)])),
  size: pick(sizes, 'Choose your company size'),
  role: pick(roles, 'Choose your role'),
  goal: pick(goals, 'Choose your main goal'),
  timeline: pick(timelines, 'Choose a timeline'),
  name: z.string().trim().min(1, 'name is required'),
  email: z.string().email({ error: 'enter an email address in the form name@example.com' }),
  company: z.string().trim().min(1, 'company is required'),
  note: z.string().max(NOTE_MAX, `keep the note under ${NOTE_MAX} characters`).optional(),
  website: z.string().optional(),
});

type Values = Record<string, string | undefined>;
type Result = ReturnType<typeof scoreAssessment>;

const contactFields = ['size', 'role', 'goal', 'timeline', 'name', 'email', 'company', 'note'];
const stepFields: string[][] = [
  ...dimensions.map((d) => d.questions.map((_, i) => questionId(d.id, i))),
  contactFields,
];
const LAST = stepFields.length - 1;

type SendState = 'sending' | 'sent' | 'failed' | 'held';

export default function Assessment() {
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [sendState, setSendState] = useState<SendState>('sending');
  const [email, setEmail] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const started = useRef(false);

  const {
    register, handleSubmit, trigger, setFocus, reset, getFieldState, formState: { errors, isSubmitting },
    // The question fields are built from data, so the form is typed as a plain record; the
    // schema still validates every field by name.
  } = useForm<Values>({ resolver: zodResolver(schema) as unknown as Resolver<Values>, shouldFocusError: false });

  useEffect(() => setReady(true), []);

  // A step change moves focus to the new step's heading, so a screen reader hears where it is.
  useEffect(() => {
    if (moved.current) headingRef.current?.focus();
  }, [step]);
  useEffect(() => {
    if (result) resultRef.current?.focus();
  }, [result]);

  const fields = stepFields[step];
  const invalid = fields.filter((name) => errors[name]);
  const errorText = (name: string) => errors[name]?.message as string | undefined;

  const focusFirstInvalid = (names: string[]) => {
    const first = stepFields[step].find((name) => names.includes(name));
    if (first) setFocus(first);
  };

  const next = async () => {
    const ok = await trigger(fields);
    if (!ok) {
      focusFirstInvalid(fields.filter((name) => getFieldState(name).invalid));
      return;
    }
    track('assessment_step', { index: step + 1 });
    moved.current = true;
    setStep((s) => Math.min(s + 1, LAST));
  };

  const back = () => {
    moved.current = true;
    setStep((s) => Math.max(s - 1, 0));
  };

  const submittedOnce = useRef(false);
  const onValid = async (values: Values) => {
    if (submittedOnce.current) return;
    submittedOnce.current = true;
    const answers = Object.fromEntries(questionIds.map((id) => [id, Number(values[id])]));
    const scored = scoreAssessment(answers, values.goal!);
    const context = captureLeadContext();
    const origin = outcomeOrigin(context);
    setEmail(values.email!);
    setResult(scored);
    // A filled honeypot is treated as spam: show the result, send nothing.
    if (values.website) { setSendState('held'); return; }
    track('assessment_completed', { stage: scored.stage.id, origin });
    setSendState('sending');
    try {
      const response = await fetch('/api/forms/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name!.trim(),
          email: values.email,
          company: values.company!.trim(),
          interest: 'consulting',
          message: summarizeForLead(scored, {
            goal: values.goal!, size: values.size!, role: values.role!, timeline: values.timeline!, note: values.note,
          }),
          // Where the visitor came from, when a link said so; cleaned again by the form service.
          context: toPayload(context),
        }),
      });
      if (!response.ok) throw new Error(`Assessment submission failed with status ${response.status}`);
      track('assessment_submitted', { stage: scored.stage.id, goal: values.goal, origin });
      setSendState('sent');
    } catch (error) {
      console.error('Failed to send the assessment', error);
      setSendState('failed');
    }
  };

  // The browser can submit from any step (Enter in a field). Before the last step that means "next".
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    if (step < LAST) {
      event.preventDefault();
      void next();
      return;
    }
    void handleSubmit(onValid, (bad) => focusFirstInvalid(Object.keys(bad)))(event);
  };

  const startAgain = () => {
    reset();
    started.current = false;
    moved.current = true;
    submittedOnce.current = false;
    setResult(null);
    setStep(0);
  };

  if (result) {
    return (
      <section className="assess-result" aria-labelledby="assess-result-title">
        <h2 id="assess-result-title" tabIndex={-1} ref={resultRef}>Your stage: {result.stage.label}</h2>
        <p className="assess-overall">Overall {result.overall} of 100. {result.stage.summary}</p>
        <p className="assess-send" role="status">
          {sendState === 'sending' && 'Sending your answers to our team…'}
          {sendState === 'sent' && `We have your answers and will reply to ${email}.`}
          {sendState === 'held' && 'Your result is below.'}
          {sendState === 'failed' && (
            <>We could not send your answers to our team. Your result is below; email{' '}
              <a href="mailto:support@intentsolutions.io">support@intentsolutions.io</a> if you want us to follow up.</>
          )}
        </p>

        <h3>By dimension</h3>
        <ul className="assess-bars">
          {result.scores.map((s) => (
            <li key={s.id}>
              <span className="assess-bar-label">{s.label}</span>
              <span className="assess-bar" aria-hidden="true"><span style={{ width: `${s.score}%` }} /></span>
              <span className="assess-bar-value">{s.score} of 100</span>
            </li>
          ))}
        </ul>

        <h3>Where to start</h3>
        <ol className="assess-opportunities">
          {result.opportunities.map((o) => (
            <li key={o.href}>
              <a href={o.href}>{o.label}</a>
              <p>{o.reason === 'goal' ? `Matches your goal: ${o.goal}.` : `Your score for ${o.dimension} is ${o.score} of 100.`}</p>
            </li>
          ))}
        </ol>

        <h3>A 90-day direction</h3>
        <ol className="assess-plan">
          {result.plan.map(([when, what]) => (
            <li key={when}><strong>{when}.</strong> {what}</li>
          ))}
        </ol>

        <p className="assess-disclaimer">
          This is a directional self-assessment, scored by fixed rules from your own answers. It is not an audit,
          and it is not a decision about you or your company. A readiness review checks the real work.
        </p>

        <div className="assess-actions">
          <a className="button primary" href="/contact/?door=outcome">Book a readiness review (2 weeks)</a>
          <button type="button" className="button secondary" onClick={() => window.print()}>Print or save as PDF</button>
          <button type="button" className="assess-link-button" onClick={startAgain}>Start again</button>
        </div>
      </section>
    );
  }

  const dimension = step < LAST ? dimensions[step] : null;

  return (
    <form
      className="assess-form"
      method="post"
      noValidate
      onSubmit={onSubmit}
      onChange={() => {
        if (!started.current) { started.current = true; track('assessment_started'); }
      }}
    >
      <p className="assess-progress">
        <span>Step {step + 1} of {stepFields.length}</span>
        <span className="assess-progress-track" aria-hidden="true">
          <span style={{ width: `${((step + 1) / stepFields.length) * 100}%` }} />
        </span>
      </p>

      <h2 className="assess-step-title" tabIndex={-1} ref={headingRef}>
        {dimension ? dimension.label : 'About you and your company'}
      </h2>
      <p className="assess-step-intro">
        {dimension ? `${dimension.intro} How true is each statement today?` : 'This shapes the suggestions. Your result appears as soon as you continue.'}
      </p>

      <p className="contact-summary" role="status" aria-live="polite">
        {invalid.length > 0 && (
          <><ErrorMark /><span>{`${invalid.length} ${dimension ? 'answer' : 'field'}${invalid.length === 1 ? ' needs' : 's need'} attention.`}</span></>
        )}
      </p>

      {dimension ? (
        <div className="assess-questions">
          {dimension.questions.map((statement, i) => {
            const id = questionId(dimension.id, i);
            const error = errorText(id);
            return (
              <fieldset key={id} className="assess-question">
                <legend>{statement}</legend>
                <div className="assess-scale">
                  {scale.map((option) => (
                    <label key={option.value} className="assess-option">
                      <input
                        type="radio"
                        value={String(option.value)}
                        {...register(id)}
                        aria-invalid={!!error}
                        aria-describedby={error ? `${id}-error` : undefined}
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
                {error && <p id={`${id}-error`} className="contact-error"><ErrorMark /><span>Error: {error}</span></p>}
              </fieldset>
            );
          })}
        </div>
      ) : (
        <div className="assess-context">
          <div className="contact-field-pair">
            <SelectField id="size" label="Company size" options={sizes} error={errorText('size')} register={register} />
            <SelectField id="role" label="Your role" options={roles} error={errorText('role')} register={register} />
          </div>
          <div className="contact-field-pair">
            <SelectField id="goal" label="Main goal" options={goals} error={errorText('goal')} register={register} />
            <SelectField id="timeline" label="When do you want to start?" options={timelines} error={errorText('timeline')} register={register} />
          </div>
          <div className="contact-field-pair">
            <Field id="assess-name" label="Name" required error={errorText('name')}>
              <input {...register('name')} id="assess-name" type="text" autoComplete="name" aria-required="true"
                aria-invalid={!!errors.name} aria-describedby={describedBy('assess-name', false, !!errors.name)} className="contact-input" />
            </Field>
            <Field id="assess-email" label="Business email" required hint="For example name@company.com" error={errorText('email')}>
              <input {...register('email')} id="assess-email" type="email" autoComplete="email" aria-required="true"
                aria-invalid={!!errors.email} aria-describedby={describedBy('assess-email', true, !!errors.email)} className="contact-input" />
            </Field>
          </div>
          <Field id="assess-company" label="Company" required error={errorText('company')}>
            <input {...register('company')} id="assess-company" type="text" autoComplete="organization" aria-required="true"
              aria-invalid={!!errors.company} aria-describedby={describedBy('assess-company', false, !!errors.company)} className="contact-input" />
          </Field>
          <Field id="assess-note" label="Anything we should know?" optional error={errorText('note')}>
            <textarea {...register('note')} id="assess-note" rows={3} maxLength={NOTE_MAX}
              aria-invalid={!!errors.note} aria-describedby={describedBy('assess-note', false, !!errors.note)} className="contact-input" />
          </Field>
          <p className="assess-consent">
            Your answers and contact details are emailed to our team so we can reply. See the{' '}
            <a href="/privacy/">privacy notice</a> and <a href="/data-retention/">data retention</a>.
          </p>
          {/* Honeypot */}
          <input {...register('website')} type="text" name="website" hidden tabIndex={-1} autoComplete="off" />
        </div>
      )}

      <div className="assess-nav">
        {step > 0 && <button type="button" className="button secondary" onClick={back}>Back</button>}
        {/* Distinct keys: if React reused the Next button as the submit button, the click that
            moves to the last step would also submit the form. */}
        {step < LAST ? (
          <button key="next" type="button" className="button primary" disabled={!ready} onClick={() => void next()}>
            {ready ? 'Next' : 'Loading…'}
          </button>
        ) : (
          <button key="submit" type="submit" className="button primary" disabled={!ready || isSubmitting}>See my result</button>
        )}
      </div>
    </form>
  );
}

function SelectField({ id, label, options, error, register }: {
  id: string;
  label: string;
  options: readonly { value: string; label: string }[];
  error?: string;
  register: UseFormRegister<Values>;
}) {
  const controlId = `assess-${id}`;
  return (
    <Field id={controlId} label={label} required error={error}>
      <select {...register(id)} id={controlId} aria-required="true" aria-invalid={!!error}
        aria-describedby={describedBy(controlId, false, !!error)} className="contact-input">
        <option value="">Choose…</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  );
}
