import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect, useRef, useState } from 'react';
import '../styles/contact.css';
import { outcomeOrigin, captureLeadContext, describeContext, toPayload, writeLeadContext } from '../lib/lead-context.mjs';

// Umami (self-hosted, loaded by Layout.astro) is the site's only analytics.
declare global {
  interface Window {
    umami?: { track: (eventName: string, data?: Record<string, unknown>) => void };
  }
}

/** Send a custom Umami event; analytics must never break a form. */
export function track(eventName: string, data?: Record<string, unknown>) {
  try { window.umami?.track(eventName, data); } catch { /* ignore */ }
}

const contactSchema = z.object({
  name: z.string().min(1, 'name is required'),
  email: z.string().email({ error: 'enter an email address in the form name@example.com' }),
  company: z.string().optional(),
  phone: z.string().optional(),
  // zod 4: a plain message for every enum failure, including the empty "Select a request..." option.
  interest: z.enum(['consulting', 'learn', 'colab', 'other'], { error: 'Choose the kind of request' }),
  message: z.string().min(10, 'describe the outcome you need in at least 10 characters'),
  // Honeypot. Never blocks validation; a filled value is handled at submit (see onSubmit).
  website: z.string().optional(),
});

type ContactForm = z.infer<typeof contactSchema>;

const interestOptions = [
  { value: 'consulting', label: 'Request an outcome' },
  { value: 'learn',      label: 'Ask about the Learn practice' },
  { value: 'colab',      label: 'Discuss a partnership' },
  { value: 'other',      label: 'Something else' },
] as const;

const steps = [
  { title: 'Name the outcome', description: 'Tell us what must change and why it matters' },
  { title: 'Define done',       description: 'We write the constraints and proof before work starts' },
  { title: 'Build and prove',   description: 'The system ships with evidence and an operating handoff' },
];

// The order the fields appear in, used to move focus to the first one that failed.
const fieldOrder = ['name', 'email', 'interest', 'message'] as const;

// A mark beside every error message, so an error is never signalled by colour alone.
export function ErrorMark() {
  return (
    <svg className="contact-error-mark" aria-hidden="true" focusable="false" viewBox="0 0 16 16" width="16" height="16">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm-.9 3.2h1.8v5.2H7.1V4.2Zm0 6.5h1.8v1.8H7.1v-1.8Z"
      />
    </svg>
  );
}

// The ids a control is described by: its format hint, then its error message when it has one.
export const describedBy = (id: string, hint: boolean, error: boolean) =>
  [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

export function Field({ id, label, required, optional, hint, error, children }: {
  id: string;
  label: string;
  required?: boolean;
  optional?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="contact-field">
      <label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true" className="contact-required"> *</span>}
        {optional && <span className="contact-optional"> (optional)</span>}
      </label>
      {hint && <p id={`${id}-hint`} className="contact-hint">{hint}</p>}
      {children}
      {/* Not an alert: the message is tied to its control by aria-describedby and read when the
          control takes focus. The one live announcement is the summary above the form. */}
      {error && <p id={`${id}-error`} className="contact-error"><ErrorMark /><span>Error: {error}</span></p>}
    </div>
  );
}

// The query keys a link uses to say where the visitor came from (src/lib/lead-context.mjs).
const CONTEXT_PARAMS = ['src', 'art', 'slug', 'svc', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

export default function Contact({ serviceLabels = {} }: { serviceLabels?: Record<string, string> }) {
  const [ready, setReady] = useState(false);
  // What the visitor was looking at when they followed a link here; empty for a direct visit.
  const [leadContext, setLeadContext] = useState<Record<string, string>>({});
  const confirmationRef = useRef<HTMLDivElement>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const focusFirstField = useRef(false);
  const pointerFocus = useRef(false);

  // Chromium brings only the caret of a focused text control into view, so a tall control (the
  // message box) whose first line is on screen can be left mostly below the fold. When focus
  // arrives from the keyboard or from the form itself, bring the whole control into view; its
  // scroll margin (contact.css) and the page's scroll padding keep it clear of the fixed chrome.
  // A control focused by a tap or click is already under the pointer and is left where it is.
  const revealFocused = (event: React.FocusEvent<HTMLFormElement>) => {
    const control = event.target as HTMLElement;
    const byPointer = pointerFocus.current;
    pointerFocus.current = false;
    if (!byPointer && control.classList.contains('contact-input')) control.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    setFocus,
  } = useForm<ContactForm>({ resolver: zodResolver(contactSchema) });

  const invalidCount = fieldOrder.filter((name) => errors[name]).length;

  // A refused submit moves focus to the first field that needs attention.
  const onInvalid = (invalid: Partial<Record<keyof ContactForm, unknown>>) => {
    const first = fieldOrder.find((name) => invalid[name]);
    if (first) setFocus(first);
  };

  useEffect(() => {
    setReady(true);
    const door = new URLSearchParams(window.location.search).get('door');
    if (door === 'outcome') setValue('interest', 'consulting');
    if (door === 'partner') setValue('interest', 'colab');
    setLeadContext(captureLeadContext());
  }, [setValue]);

  const about = describeContext(leadContext, serviceLabels);

  // The visitor can drop the context. The link's own keys leave the address too, so a reload
  // does not bring it back.
  const removeLeadContext = () => {
    writeLeadContext({});
    setLeadContext({});
    const url = new URL(window.location.href);
    for (const key of CONTEXT_PARAMS) url.searchParams.delete(key);
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  };

  useEffect(() => {
    if (submitted) {
      confirmationRef.current?.focus();
    } else if (focusFirstField.current) {
      focusFirstField.current = false;
      formRef.current?.querySelector<HTMLElement>('input:not([hidden]), select, textarea')?.focus();
    }
  }, [submitted]);

  const submittedOnce = useRef(false);
  const onSubmit = async (data: ContactForm) => {
    if (submittedOnce.current) return;
    submittedOnce.current = true;
    // A filled honeypot is treated as spam: show the success state without posting, so a browser
    // that autofills the hidden field never leaves a person stuck with no message.
    if (data.website) {
      setSubmitted(true);
      reset({ name: '', email: '', company: '', phone: '', message: '', website: '', interest: data.interest });
      return;
    }
    try {
      setSubmitError(null);

      const response = await fetch('/api/forms/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:        data.name,
          email:       data.email,
          company:     data.company     || undefined,
          phone:       data.phone       || undefined,
          interest:    data.interest,
          message:     data.message,
          website:     data.website     || undefined,
          // Optional: cleaned again by the form service, which drops anything it does not accept.
          context:     toPayload(leadContext),
        }),
      });

      // The service allows three requests an hour from one address. Say so; do not call it a fault.
      if (response.status === 429) {
        submittedOnce.current = false;
        setSubmitError('You have sent several requests in the last hour, so this one was not sent. Email support@intentsolutions.io, or try again in an hour.');
        return;
      }
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Form submission failed with status ${response.status}`);
      }

      const door = new URLSearchParams(window.location.search).get('door') || 'none';
      // Fixed catalog and site identifiers only; never a form value.
      track('contact_submitted', {
        door: ['partner', 'outcome'].includes(door) ? door : 'none',
        interest: data.interest,
        service: about.service ? leadContext.service : 'none',
        source: leadContext.source_site ?? 'direct',
        origin: outcomeOrigin(leadContext),
      });

      setSubmitted(true);
      reset({ name: '', email: '', company: '', phone: '', message: '', website: '', interest: data.interest });
    } catch (error) {
      submittedOnce.current = false;
      console.error('Failed to submit contact form', error);
      setSubmitError('Something went wrong. Please email support@intentsolutions.io directly.');
    }
  };

  return (
    <div id="contact" className="contact-layout">
      <section className="contact-form-panel" aria-label="Outcome request">
        {submitted ? (
          <div className="contact-confirmation" role="status" tabIndex={-1} ref={confirmationRef}>
            <h2>Request received.</h2>
            <p>We will answer whether it is a fit.</p>
            <button type="button" className="contact-secondary" onClick={() => { focusFirstField.current = true; submittedOnce.current = false; setSubmitted(false); }}>
              Send another request
            </button>
          </div>
        ) : (
          <form
            method="post"
            noValidate
            ref={formRef}
            onSubmit={handleSubmit(onSubmit, onInvalid)}
            onPointerDown={(event) => { pointerFocus.current = (event.target as HTMLElement).classList.contains('contact-input'); }}
            onClick={() => { pointerFocus.current = false; }}
            onFocus={revealFocused}
            className="contact-form"
          >
            <p className="contact-form-note">We read every request and answer whether it is a fit. Fields marked * are required.</p>
            {(about.service || about.artifact) && (
              <div className="contact-context" role="group" aria-labelledby="contact-context-title">
                <p id="contact-context-title" className="contact-context-title">
                  {about.service ? <>You are asking about <strong>{about.service}</strong></> : <>You came here from <strong>{about.artifact}</strong></>}
                  {about.service && about.artifact ? <>, after looking at {about.artifact}</> : null}.
                </p>
                <p className="contact-hint">We send this with your request so we know where to start. Remove it if it is not what you mean.</p>
                <button type="button" className="contact-secondary contact-context-remove" onClick={removeLeadContext}>
                  Remove this from my request
                </button>
              </div>
            )}
            {/* One polite announcement for a refused submit, however many fields failed. */}
            <p className="contact-summary" role="status" aria-live="polite">
              {invalidCount > 0 && (
                <><ErrorMark /><span>{invalidCount === 1 ? '1 field needs attention.' : `${invalidCount} fields need attention.`}</span></>
              )}
            </p>
            {/* Name & Email */}
            <div className="contact-field-pair">
              <Field id="name" label="Name" required error={errors.name?.message}>
                <input
                  {...register('name')}
                  type="text"
                  id="name"
                  autoComplete="name"
                  aria-required="true"
                  aria-invalid={!!errors.name}
                  aria-describedby={describedBy('name', false, !!errors.name)}
                  className="contact-input"
                />
              </Field>
              <Field id="email" label="Email" required hint="For example name@example.com" error={errors.email?.message}>
                <input
                  {...register('email')}
                  type="email"
                  id="email"
                  autoComplete="email"
                  aria-required="true"
                  aria-invalid={!!errors.email}
                  aria-describedby={describedBy('email', true, !!errors.email)}
                  className="contact-input"
                />
              </Field>
            </div>

            {/* Company & Phone */}
            <div className="contact-field-pair">
              <Field id="company" label="Company" optional>
                <input
                  {...register('company')}
                  type="text"
                  id="company"
                  autoComplete="organization"
                  className="contact-input"
                />
              </Field>
              <Field id="phone" label="Phone" optional hint="For example +1 555 123 4567">
                <input
                  {...register('phone')}
                  type="tel"
                  id="phone"
                  autoComplete="tel"
                  aria-describedby={describedBy('phone', true, false)}
                  className="contact-input"
                />
              </Field>
            </div>

            {/* Interest */}
            <Field id="interest" label="What kind of request is this?" required error={errors.interest?.message}>
              <select
                {...register('interest')}
                id="interest"
                aria-required="true"
                aria-invalid={!!errors.interest}
                aria-describedby={describedBy('interest', false, !!errors.interest)}
                className="contact-input"
              >
                <option value="">Select a request...</option>
                {interestOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </Field>

            {/* Message */}
            <Field
              id="message"
              label="What outcome do you need, and how will you know it worked?"
              required
              hint="Describe the change you need, where it must run, and the evidence that would make you trust it."
              error={errors.message?.message}
            >
              <textarea
                {...register('message')}
                id="message"
                aria-required="true"
                aria-invalid={!!errors.message}
                aria-describedby={describedBy('message', true, !!errors.message)}
                rows={4}
                className="contact-input"
              />
            </Field>

            {/* Honeypot */}
            <input {...register('website')} type="text" name="website" hidden tabIndex={-1} autoComplete="off" />

            {submitError && <p role="alert" className="contact-error"><ErrorMark /><span>Error: {submitError}</span></p>}
            <p className="contact-status" role="status" aria-live="polite">{isSubmitting ? 'Sending your request' : ''}</p>
            <button type="submit" disabled={!ready || isSubmitting} className="contact-submit">
              {!ready ? 'Loading form...' : isSubmitting ? 'Sending...' : 'Send request'}
            </button>
          </form>
        )}
      </section>

      <aside className="contact-next" aria-labelledby="contact-next-title">
        <h2 id="contact-next-title">What happens next</h2>
        <ol className="contact-steps">
          {steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.description}.</p>
            </li>
          ))}
        </ol>
        <div className="contact-paths">
          <h2>Other paths</h2>
          <a href="mailto:support@intentsolutions.io">support@intentsolutions.io</a>
          <a href="https://learn.intentsolutions.io/">Learn the method</a>
        </div>
      </aside>
    </div>
  );
}
