// Contract checks for the lead-context handoff (src/lib/lead-context.mjs): what a link may put
// into the session, what is refused, how a later link replaces an earlier one, and the exact
// shape sent to the form service. Run: npm run test:lead-context
import assert from 'node:assert/strict';
import {
  STORAGE_KEY, outcomeOrigin, captureLeadContext, cleanContext, contextFromSearch, describeContext, mergeContext,
  readLeadContext, toPayload, writeLeadContext,
} from '../src/lib/lead-context.mjs';
import { services } from '../src/data/services.mjs';

let checks = 0;
const eq = (actual, expected, label) => { assert.deepEqual(actual, expected, label); checks++; };

// A window with just enough behaviour: a location and a session store.
function fakeWindow(search = '', { refuseStorage = false } = {}) {
  const store = new Map();
  return {
    location: { search },
    sessionStorage: {
      getItem: (key) => { if (refuseStorage) throw new Error('refused'); return store.has(key) ? store.get(key) : null; },
      setItem: (key, value) => { if (refuseStorage) throw new Error('refused'); store.set(key, String(value)); },
      removeItem: (key) => { if (refuseStorage) throw new Error('refused'); store.delete(key); },
    },
    store,
  };
}

// ── Reading a link ───────────────────────────────────────────────────────────────────────────
eq(contextFromSearch(''), {}, 'no query, no context');
eq(contextFromSearch('?door=outcome'), {}, 'the door alone is not context');
eq(contextFromSearch('?src=tos&art=pack&slug=supabase-pack&svc=ai-coding-agent-enablement'),
  { source_site: 'tonsofskills.com', artifact_type: 'pack', artifact_slug: 'supabase-pack', service: 'ai-coding-agent-enablement' },
  'a full Tons of Skills link');
eq(contextFromSearch('?utm_source=tonsofskills&utm_medium=referral&utm_campaign=services'),
  { source_site: 'tonsofskills.com', utm_source: 'tonsofskills', utm_medium: 'referral', utm_campaign: 'services' },
  'links published before the src key still name their source');
eq(contextFromSearch('?src=evil&utm_source=tonsofskills'), { source_site: 'tonsofskills.com', utm_source: 'tonsofskills' },
  'an unknown src key is ignored');

for (const [search, label] of [
  ['?svc=Agentic%20Engineering', 'a service that is not a slug'],
  ['?svc=https%3A%2F%2Fevil.example', 'a URL as a service'],
  ['?svc=' + 'a'.repeat(65), 'an overlong service'],
  ['?art=pack', 'an artifact type with no slug'],
  ['?slug=supabase-pack', 'an artifact slug with no type'],
  ['?art=malware&slug=x', 'an unknown artifact type'],
  ['?art=pack&slug=..%2F..%2Fetc', 'a path as an artifact slug'],
  ['?art=pack&slug=%3Cscript%3E', 'markup as an artifact slug'],
  ['?utm_source=a%20b', 'a campaign tag with a space'],
  ['?source_site=tonsofskills.com&service=x&artifact_type=pack&artifact_slug=y', 'payload field names are not link keys'],
]) eq(contextFromSearch(search), {}, `refused: ${label}`);

eq(cleanContext({ source_site: 'evil.example', service: 'ai-workflows', extra: 'x', v: 9 }), { service: 'ai-workflows' }, 'unknown site and keys dropped');
for (const raw of [null, undefined, 'x', 7, ['service'], Object.create({ service: 'ai-workflows' })]) eq(cleanContext(raw), {}, 'non-objects and inherited keys');

// ── A later link wins ────────────────────────────────────────────────────────────────────────
const fromTos = contextFromSearch('?src=tos&art=pack&slug=supabase-pack&svc=ai-coding-agent-enablement&utm_campaign=services');
eq(mergeContext(fromTos, { service: 'legacy-rescue' }),
  { ...fromTos, service: 'legacy-rescue' }, 'choosing another service keeps where the visitor came from');
eq(mergeContext(fromTos, contextFromSearch('?src=tos&art=skill&slug=pdf-tools')),
  { ...fromTos, artifact_type: 'skill', artifact_slug: 'pdf-tools' }, 'a second artifact from the same site replaces the first');
eq(mergeContext(fromTos, contextFromSearch('?src=sat')),
  { source_site: 'startaitools.com', service: 'ai-coding-agent-enablement' },
  'a new source drops the earlier source\'s artifact and campaign, and keeps the chosen service');
eq(mergeContext({ service: 'x', junk: 1 }, {}), { service: 'x' }, 'merging cleans what was stored');

// ── The session ──────────────────────────────────────────────────────────────────────────────
{
  const win = fakeWindow('?door=outcome');
  eq(captureLeadContext(win), {}, 'a plain visit stores nothing');
  eq(win.store.size, 0, 'and writes nothing');
}
{
  const win = fakeWindow('?src=tos&art=pack&slug=supabase-pack');
  captureLeadContext(win);
  eq(JSON.parse(win.store.get(STORAGE_KEY)), { source_site: 'tonsofskills.com', artifact_type: 'pack', artifact_slug: 'supabase-pack' }, 'the landing link is stored');
  win.location.search = '?door=outcome&svc=ai-coding-agent-enablement';
  eq(captureLeadContext(win), { source_site: 'tonsofskills.com', artifact_type: 'pack', artifact_slug: 'supabase-pack', service: 'ai-coding-agent-enablement' },
    'the contact link adds the service to it');
  win.location.search = '';
  eq(captureLeadContext(win), readLeadContext(win), 'a later plain page changes nothing');
  eq(writeLeadContext({}, win), {}, 'clearing');
  eq(win.store.size, 0, 'removes the stored value');
}
{
  const win = fakeWindow();
  win.store.set(STORAGE_KEY, '{not json');
  eq(readLeadContext(win), {}, 'a corrupt stored value reads as empty');
  win.store.set(STORAGE_KEY, JSON.stringify({ service: 'https://evil.example', artifact_type: 'pack', artifact_slug: 'ok-slug' }));
  eq(readLeadContext(win), { artifact_type: 'pack', artifact_slug: 'ok-slug' }, 'a tampered stored value is cleaned on read');
}
{
  const win = fakeWindow('?svc=ai-workflows', { refuseStorage: true });
  eq(captureLeadContext(win), { service: 'ai-workflows' }, 'refused storage still yields this page\'s context');
  eq(readLeadContext(win), {}, 'and never throws');
  eq(captureLeadContext(undefined), {}, 'no window (server render)');
}

// ── What is sent ─────────────────────────────────────────────────────────────────────────────
eq(toPayload({}), undefined, 'nothing to send');
eq(toPayload({ junk: 'x' }), undefined, 'nothing valid to send');
eq(toPayload(fromTos), { v: 1, ...fromTos }, 'the payload is the cleaned context with its version');

// ── What the visitor reads ───────────────────────────────────────────────────────────────────
const labels = Object.fromEntries(services.map((service) => [service.slug, service.label]));
eq(describeContext({}, labels), {}, 'nothing to describe');
eq(describeContext(fromTos, labels), { service: 'AI coding agent enablement', artifact: 'the supabase-pack pack on Tons of Skills' }, 'service and artifact');
eq(describeContext({ service: 'not-a-service' }, labels), {}, 'a service the catalog does not know is not shown');
eq(describeContext({ source_site: 'tonsofskills.com' }, labels), { artifact: 'Tons of Skills' }, 'a source with no artifact');
eq(describeContext({ source_site: 'intentsolutions.io' }, labels), {}, 'this site is not a source worth naming');
eq(describeContext({ artifact_type: 'skill', artifact_slug: 'pdf-tools' }, labels), { artifact: 'the pdf-tools skill' }, 'an artifact with no site');
// Every service page's own contact link resolves to a label.
for (const service of services) {
  eq(describeContext(contextFromSearch(`?door=outcome&svc=${service.slug}`), labels), { service: service.label }, `service link: ${service.slug}`);
}

for (const channel of ['linkedin', 'x', 'medium', 'substack', 'devto', 'hashnode']) {
  const win = fakeWindow(`?src=sat&art=post&slug=demo&utm_source=${channel}&utm_campaign=demo`);
  captureLeadContext(win);
  win.location.search = '?svc=ai-workflows';
  const ctx = captureLeadContext(win);
  eq(outcomeOrigin(ctx, 'demo other'), `startaitools.com:${channel}:demo`, 'attributed article');
  eq(outcomeOrigin(ctx, ''), `startaitools.com:${channel}:unknown`, 'reject arbitrary slugs');
  win.location.search = '?src=sat&art=post&slug=second';
  eq(outcomeOrigin(captureLeadContext(win), 'second'), 'startaitools.com:unattributed:second', 'clear stale channel');
}
eq(outcomeOrigin({utm_source:'private'}, ''), 'unattributed:unattributed:unknown', 'reject arbitrary campaigns');

const longPost = 'scaling-ai-batch-processing-enhancing-235-plugins-with-vertex-ai-gemini-on-the-free-tier';
for (const length of [79,80,81,88,100,101]) {
  const slug = length === 88 ? longPost : 'a'.repeat(length);
  const query = '?src=sat&art=post&slug='+slug;
  const win = fakeWindow(query+'&utm_source=linkedin&utm_content=li_company&utm_campaign='+slug);
  const ctx = captureLeadContext(win);
  eq(ctx.artifact_slug, length <= 100 ? slug : undefined, 'bounded article');
  eq(ctx.utm_campaign, length <= 100 ? slug.slice(0,80) : undefined, 'bounded paired campaign');
  if (length <= 100) {
    eq(outcomeOrigin(ctx, slug), 'startaitools.com:linkedin:'+slug+':li_company', 'valid placement');
    win.location.search = query;
    eq(captureLeadContext(win).utm_source, undefined, 'untagged same article resets source');
  }
}
const revisit = fakeWindow('?src=sat&art=post&slug=demo&utm_source=x&utm_campaign=demo&utm_content=x_article');
captureLeadContext(revisit);
revisit.location.search = '?utm_source=x';
eq(captureLeadContext(revisit).artifact_slug, undefined, 'new bare source clears article');
revisit.location.search = '';
revisit.location.origin = 'https://intentsolutions.io';
revisit.document = {referrer:'https://example.org/'};
eq(captureLeadContext(revisit), {}, 'external untagged acquisition');
eq(captureLeadContext(fakeWindow('')), {}, 'empty session');
console.log(`lead-context: ${checks} checks passed`);
