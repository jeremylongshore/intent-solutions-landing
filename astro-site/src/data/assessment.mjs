// AI readiness self-assessment: questions, scoring and the lead summary.
// Pure data and pure functions, so scripts/test-assessment.mjs can check every rule without a
// browser. Scoring is deterministic and runs in the visitor's browser; no model is involved.
// The result is a directional self-assessment, not an audit, and the page says so.
import { services, servicePath } from './services.mjs';

export const scale = [
  { value: 0, label: 'Not yet' },
  { value: 1, label: 'Starting' },
  { value: 2, label: 'In place' },
  { value: 3, label: 'Proven' },
];

const MAX_POINTS = 3;

export const dimensions = [
  {
    id: 'people',
    label: 'People',
    intro: 'Who uses AI, who owns it, and whether they were trained on your own work.',
    service: 'ai-coding-agent-enablement',
    questions: [
      'People use AI tools in their daily work, not only now and then.',
      'Someone owns AI adoption and has the time to do it.',
      'People have been trained on our own work, not only on generic demos.',
    ],
  },
  {
    id: 'process',
    label: 'Process',
    intro: 'Whether the work AI should help with is written down, reviewed and repeatable.',
    service: 'ai-workflows',
    questions: [
      'We have written down the workflows where AI could save time.',
      'AI-assisted work goes through the same review as any other work.',
      'Repeatable AI work is captured as shared instructions, templates or skills.',
    ],
  },
  {
    id: 'platform',
    label: 'Platform',
    intro: 'Your tools and data: whether AI can reach what it needs, safely.',
    service: 'systems-integration',
    questions: [
      'The data AI needs is reachable, current and permissioned.',
      'Our core systems connect through APIs or integrations, not re-keying.',
      'Approved AI tools are set up for team use, with access controls.',
    ],
  },
  {
    id: 'governance',
    label: 'Governance',
    intro: 'The rules: what AI may touch, how sensitive data is handled, what is recorded.',
    service: 'ai-governance-and-roi',
    questions: [
      'We have a written policy for what AI may and may not touch.',
      'How sensitive data is handled with AI tools has been reviewed.',
      'We record what AI systems do, so we could explain a result later.',
    ],
  },
  {
    id: 'measurement',
    label: 'Measurement',
    intro: 'Whether you can show what AI changed and what it returned.',
    service: 'ai-governance-and-roi',
    questions: [
      'We took a baseline before introducing AI tools.',
      'We track at least one business or delivery metric for AI work.',
      'We can tell leadership what our AI spend returned.',
    ],
  },
];

/** The id of question `index` (0-based) in a dimension, e.g. people-1. */
export const questionId = (dimensionId, index) => `${dimensionId}-${index + 1}`;

export const questionIds = dimensions.flatMap((d) => d.questions.map((_, i) => questionId(d.id, i)));

export const sizes = [
  { value: '1-49', label: '1 to 49 people' },
  { value: '50-249', label: '50 to 249 people' },
  { value: '250-999', label: '250 to 999 people' },
  { value: '1000+', label: '1,000 or more people' },
];

export const roles = [
  { value: 'engineering-leader', label: 'Engineering leader' },
  { value: 'business-owner', label: 'Business owner or operator' },
  { value: 'other', label: 'Something else' },
];

// Each goal points at the service built for it (slugs from services.mjs).
export const goals = [
  { value: 'coding-agents', label: 'Ship faster with AI coding agents', service: 'ai-coding-agent-enablement' },
  { value: 'automate-workflow', label: 'Automate a manual workflow', service: 'ai-workflows' },
  { value: 'modernize-legacy', label: 'Modernize a legacy system', service: 'legacy-modernization' },
  { value: 'prove-roi', label: 'Prove ROI and put governance in place', service: 'ai-governance-and-roi' },
  { value: 'connect-systems', label: 'Connect systems that do not talk to each other', service: 'systems-integration' },
  { value: 'cut-saas', label: 'Cut what we spend on rented software', service: 'own-your-software' },
];

export const timelines = [
  { value: 'now', label: 'This quarter' },
  { value: 'next', label: 'Next quarter' },
  { value: 'later', label: 'Later this year' },
  { value: 'exploring', label: 'Just exploring' },
];

// Stage by overall score (0 to 100). A score at a threshold belongs to the higher stage.
export const stages = [
  { id: 'exploring', label: 'Exploring', min: 0, summary: 'AI is mostly individual experiments. The first job is choosing one piece of real work and agreeing how you will know it worked.' },
  { id: 'piloting', label: 'Piloting', min: 25, summary: 'Some AI work is happening, but it is not yet repeatable, reviewed or measured. The next job is turning one pilot into a result you can show.' },
  { id: 'scaling', label: 'Scaling', min: 50, summary: 'AI is part of real work in places. The next job is making it consistent across teams, with rules and numbers leadership trusts.' },
  { id: 'operating', label: 'Operating', min: 75, summary: 'AI runs inside measured, governed work. The next job is widening it to harder workflows without losing the controls.' },
];

// A three-phase 90-day direction for each stage.
/** @type {Record<string, [string, string][]>} */
export const plans = {
  exploring: [
    ['Days 1 to 30', 'Pick one workflow with a clear owner. Write down how it runs today and take a baseline: time, cost, error rate.'],
    ['Days 31 to 60', 'Run a small, reviewed pilot on that workflow with an approved tool and a written rule for what it may touch.'],
    ['Days 61 to 90', 'Compare the result with the baseline. Keep it, change it or stop it, and record why.'],
  ],
  piloting: [
    ['Days 1 to 30', 'Choose the pilot with the best evidence. Agree the test it must pass and the metric leadership will judge it by.'],
    ['Days 31 to 60', 'Put it into production for one team, with review rules, access controls and logging.'],
    ['Days 61 to 90', 'Report the result against the baseline and write the playbook a second team would follow.'],
  ],
  scaling: [
    ['Days 1 to 30', 'Standardise what works: shared instructions, review rules and one policy across the teams already using AI.'],
    ['Days 31 to 60', 'Extend to the next two workflows or teams, measured the same way.'],
    ['Days 61 to 90', 'Give leadership one view of spend, throughput and quality, and retire the tools that did not pay off.'],
  ],
  operating: [
    ['Days 1 to 30', 'Review the controls against the harder work you want next: sensitive data, customer-facing steps, regulated records.'],
    ['Days 31 to 60', 'Take on one harder workflow under those controls, with an agreed test before it ships.'],
    ['Days 61 to 90', 'Audit the results and the records end to end, and set next year’s targets from the numbers.'],
  ],
};

const serviceBySlug = new Map(services.map((s) => [s.slug, s]));
const option = (list, value) => list.find((item) => item.value === value);

/** Check the answers: every question present, every value 0 to 3. Returns a list of problems. */
export function validateAnswers(answers) {
  const problems = [];
  for (const id of questionIds) {
    const value = Number(answers?.[id]);
    if (answers?.[id] === undefined || answers?.[id] === '' || !Number.isInteger(value) || value < 0 || value > MAX_POINTS) {
      problems.push(id);
    }
  }
  return problems;
}

export const stageFor = (overall) => [...stages].reverse().find((stage) => overall >= stage.min);

/**
 * Score the answers.
 * @param {Record<string, number|string>} answers question id → 0..3
 * @param {string} goal one of goals[].value
 */
export function scoreAssessment(answers, goal) {
  const problems = validateAnswers(answers);
  if (problems.length) throw new Error(`Missing or invalid answers: ${problems.join(', ')}`);
  const goalOption = option(goals, goal);
  if (!goalOption) throw new Error(`Unknown goal: ${goal}`);

  const scores = dimensions.map((d, order) => {
    const points = d.questions.reduce((sum, _, i) => sum + Number(answers[questionId(d.id, i)]), 0);
    return { id: d.id, label: d.label, order, score: Math.round((points / (d.questions.length * MAX_POINTS)) * 100) };
  });
  const overall = Math.round(scores.reduce((sum, s) => sum + s.score, 0) / scores.length);
  const stage = stageFor(overall);

  // Lowest first; a tie keeps the dimensions' own order, so the result never depends on sort luck.
  const weakest = [...scores].sort((a, b) => a.score - b.score || a.order - b.order);

  // The goal's service first, then the services for the weakest dimensions, without repeats.
  /** @type {{ slug: string, reason: 'goal' | 'dimension', goal?: string, dimension?: string, score?: number }[]} */
  const picked = [{ slug: goalOption.service, reason: 'goal', goal: goalOption.label }];
  for (const s of weakest) {
    if (picked.length === 3) break;
    const slug = dimensions[s.order].service;
    if (!picked.some((p) => p.slug === slug)) picked.push({ slug, reason: 'dimension', dimension: s.label, score: s.score });
  }
  const opportunities = picked.map((p) => {
    const service = serviceBySlug.get(p.slug);
    if (!service) throw new Error(`Service not in the catalogue: ${p.slug}`);
    return { ...p, label: service.label, href: servicePath(p.slug) };
  });

  return {
    scores: scores.map(({ id, label, score }) => ({ id, label, score })),
    overall,
    stage: { id: stage.id, label: stage.label, summary: stage.summary },
    weakest: weakest.slice(0, 2).map((s) => s.id),
    opportunities,
    plan: plans[stage.id],
  };
}

export const SUMMARY_LIMIT = 4000;

/**
 * The plain-text message sent with the lead, under the form service's 4,000-character limit.
 * @param {ReturnType<typeof scoreAssessment>} result
 * @param {{goal:string,size:string,role:string,timeline:string,company?:string,note?:string}} context
 */
export function summarizeForLead(result, context) {
  const label = (list, value) => option(list, value)?.label ?? 'Not given';
  const lines = [
    'AI readiness self-assessment (source: assessment)',
    `Stage: ${result.stage.label} (overall ${result.overall}/100)`,
    `Scores: ${result.scores.map((s) => `${s.label} ${s.score}`).join(', ')}`,
    `Goal: ${label(goals, context.goal)}`,
    `Company size: ${label(sizes, context.size)}`,
    `Role: ${label(roles, context.role)}`,
    `Timeline: ${label(timelines, context.timeline)}`,
    `Suggested: ${result.opportunities.map((o) => o.label).join('; ')}`,
  ];
  const head = lines.join('\n');
  // The form service refuses control characters other than tab and line breaks.
  const note = String(context.note ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim();
  if (!note) return head;
  const prefix = '\nNote: ';
  const room = SUMMARY_LIMIT - head.length - prefix.length;
  const clipped = note.length > room ? `${note.slice(0, Math.max(0, room - 1))}…` : note;
  return `${head}${prefix}${clipped}`;
}
