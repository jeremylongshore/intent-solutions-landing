// Contract checks for the AI readiness self-assessment (src/data/assessment.mjs):
// scoring boundaries, stage thresholds, goal → service mapping, opportunity rules and the
// lead summary's size limit. Run: npm run test:assessment
import assert from 'node:assert/strict';
import {
  dimensions, questionIds, questionId, goals, sizes, roles, timelines, stages, plans,
  scoreAssessment, summarizeForLead, validateAnswers, stageFor, SUMMARY_LIMIT,
} from '../src/data/assessment.mjs';
import { services } from '../src/data/services.mjs';

let checks = 0;
const eq = (actual, expected, label) => { assert.deepEqual(actual, expected, label); checks++; };
const ok = (value, label) => { assert.ok(value, label); checks++; };

const all = (value) => Object.fromEntries(questionIds.map((id) => [id, value]));
const withDimension = (base, dimensionId, value) => {
  const answers = { ...base };
  dimensions.find((d) => d.id === dimensionId).questions.forEach((_, i) => { answers[questionId(dimensionId, i)] = value; });
  return answers;
};

// Shape: five dimensions of three statements, unique ids.
eq(dimensions.map((d) => d.id), ['people', 'process', 'platform', 'governance', 'measurement'], 'Five dimensions in order');
for (const d of dimensions) eq(d.questions.length, 3, `${d.id} has three statements`);
eq(new Set(questionIds).size, 15, 'Fifteen unique question ids');

// Every service a goal or dimension points at exists in the catalogue.
const slugs = new Set(services.map((s) => s.slug));
for (const g of goals) ok(slugs.has(g.service), `goal ${g.value} → existing service ${g.service}`);
for (const d of dimensions) ok(slugs.has(d.service), `dimension ${d.id} → existing service ${d.service}`);
eq(goals.length, 6, 'Six goals');
eq(new Set(goals.map((g) => g.service)).size, 6, 'Each goal maps to a different service');

// Scoring boundaries.
let r = scoreAssessment(all(0), 'coding-agents');
eq(r.scores.map((s) => s.score), [0, 0, 0, 0, 0], 'All Not yet scores 0');
eq([r.overall, r.stage.id], [0, 'exploring'], 'Floor is Exploring');
r = scoreAssessment(all(3), 'coding-agents');
eq(r.scores.map((s) => s.score), [100, 100, 100, 100, 100], 'All Proven scores 100');
eq([r.overall, r.stage.id], [100, 'operating'], 'Ceiling is Operating');
r = scoreAssessment(all('2'), 'coding-agents');
eq(r.overall, 67, 'String answers from radio inputs are read as numbers (2/3 → 67)');
r = scoreAssessment({ ...all(0), 'people-1': 1 }, 'coding-agents');
eq(r.scores[0].score, 11, 'One Starting answer in a dimension is 1/9 → 11');

// Stage thresholds: a score at a threshold belongs to the higher stage.
eq([0, 24, 25, 49, 50, 74, 75, 100].map((n) => stageFor(n).id),
  ['exploring', 'exploring', 'piloting', 'piloting', 'scaling', 'scaling', 'operating', 'operating'], 'Stage thresholds');
eq(stages.map((s) => s.min), [0, 25, 50, 75], 'Stage minimums');
for (const s of stages) eq(plans[s.id].length, 3, `${s.id} has a three-phase 90-day plan`);

// Opportunities: the goal first, then the two weakest dimensions, three unique services.
r = scoreAssessment(withDimension(withDimension(all(3), 'platform', 0), 'process', 1), 'modernize-legacy');
eq(r.opportunities.map((o) => o.href), ['/services/legacy-modernization/', '/services/systems-integration/', '/services/ai-workflows/'],
  'Goal, then weakest (Platform), then next weakest (Process)');
eq(r.opportunities.map((o) => o.reason), ['goal', 'dimension', 'dimension'], 'Reasons recorded');
eq(r.weakest, ['platform', 'process'], 'Two weakest dimensions');

// A weak dimension whose service is already the goal's is skipped, not repeated.
r = scoreAssessment(withDimension(withDimension(all(3), 'people', 0), 'process', 1), 'coding-agents');
eq(r.opportunities.map((o) => o.href), ['/services/ai-coding-agent-enablement/', '/services/ai-workflows/', '/services/systems-integration/'],
  'Goal service not repeated; the next weakest dimension fills the slot');

// Governance and measurement share a service; ties keep dimension order.
r = scoreAssessment(withDimension(withDimension(all(3), 'governance', 0), 'measurement', 0), 'cut-saas');
eq(r.opportunities.map((o) => o.href), ['/services/own-your-software/', '/services/ai-governance-and-roi/', '/services/ai-coding-agent-enablement/'],
  'Shared service listed once; tie at 100 falls back to the first dimension in order');
for (const goal of goals) for (const v of [0, 1, 2, 3]) {
  const res = scoreAssessment(all(v), goal.value);
  eq(res.opportunities.length, 3, `${goal.value}/${v}: three opportunities`);
  eq(new Set(res.opportunities.map((o) => o.href)).size, 3, `${goal.value}/${v}: no repeats`);
  eq(res.opportunities[0].href, `/services/${goal.service}/`, `${goal.value}: goal's service first`);
}

// Invalid input is refused, not scored.
eq(validateAnswers(all(0)), [], 'Complete answers validate');
eq(validateAnswers({ ...all(0), 'people-1': 4 }), ['people-1'], 'Out of range refused');
eq(validateAnswers({ ...all(0), 'measurement-3': '' }), ['measurement-3'], 'Empty refused');
const missing = all(0); delete missing['process-2'];
eq(validateAnswers(missing), ['process-2'], 'Missing refused');
assert.throws(() => scoreAssessment(missing, 'coding-agents')); checks++;
assert.throws(() => scoreAssessment(all(1), 'not-a-goal')); checks++;
const input = all(1); const before = JSON.stringify(input); scoreAssessment(input, 'prove-roi');
eq(JSON.stringify(input), before, 'Scoring does not mutate answers');

// Lead summary: required facts present, under the form service's limit even at maximum input.
const context = { goal: 'prove-roi', size: '250-999', role: 'engineering-leader', timeline: 'now', note: 'We run three AI tools and cannot say what they return.' };
r = scoreAssessment(all(1), context.goal);
const summary = summarizeForLead(r, context);
for (const fact of ['source: assessment', 'Stage: Piloting', 'People 33', 'Prove ROI', '250 to 999 people', 'Engineering leader', 'This quarter', 'Note: We run three']) {
  ok(summary.includes(fact), `summary includes "${fact}"`);
}
ok(summary.trim().length >= 10 && !/^[A-Za-z]{10,}$/.test(summary.trim()), 'Summary passes the form service message rules');
const longest = summarizeForLead(r, {
  goal: goals.reduce((a, b) => (a.label.length > b.label.length ? a : b)).value,
  size: sizes.reduce((a, b) => (a.label.length > b.label.length ? a : b)).value,
  role: roles.reduce((a, b) => (a.label.length > b.label.length ? a : b)).value,
  timeline: timelines.reduce((a, b) => (a.label.length > b.label.length ? a : b)).value,
  note: 'x'.repeat(20000),
});
ok(longest.length <= SUMMARY_LIMIT, `Maximal summary is ${longest.length} ≤ ${SUMMARY_LIMIT}`);
ok(longest.endsWith('…'), 'An over-long note is clipped and marked');
eq(summarizeForLead(r, { ...context, note: 'a\u0000b\u0007c\nd' }).endsWith('Note: abc\nd'), true, 'Control characters stripped, line breaks kept');
eq(summarizeForLead(r, { ...context, note: '   ' }).includes('Note:'), false, 'Blank note omitted');

console.log(`PASS: ${checks} assessment scoring, stage, mapping and summary checks.`);
