// Carries "what was this visitor looking at" from a link into the contact form.
//
// A link into this site may name a source, an artifact and a service in its query string:
//   /services/ai-coding-agent-enablement/?src=tos&art=pack&slug=supabase-pack
//   /contact/?door=outcome&svc=legacy-rescue
// The values are kept for the browser session, shown to the visitor on the contact form (where
// they can remove them) and sent with the inquiry as `context`. The form service cleans the
// same fields again with the same rules (intent-os, forms-api/lead-context.mjs); nothing here
// is trusted there.
//
// Only fixed enums and narrow slugs are read. No URL, referrer, search term or free text is
// ever stored or sent, and nothing is stored until a link supplies a value.

export const LEAD_CONTEXT_VERSION = 1;
export const STORAGE_KEY = 'is-lead-context-v1';

/** Short source keys a link may carry, and the site each stands for. */
export const SOURCE_SITES = Object.freeze({
  tos: 'tonsofskills.com',
  sat: 'startaitools.com',
  is: 'intentsolutions.io',
});
const SITE_NAMES = Object.freeze({
  'tonsofskills.com': 'Tons of Skills',
  'startaitools.com': 'Start AI Tools',
  'intentsolutions.io': 'Intent Solutions',
});
// Links published before the `src` key existed identify the source this way.
const UTM_SOURCE_SITES = Object.freeze({ tonsofskills: 'tonsofskills.com', startaitools: 'startaitools.com' });

export const ARTIFACT_TYPES = Object.freeze(['plugin', 'skill', 'pack', 'collection', 'playbook', 'guide', 'doc', 'post', 'service', 'assessment']);
const ARTIFACT_SLUG_RE = /^[a-z0-9][a-z0-9._-]{0,99}$/;
const SERVICE_SLUG_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const UTM_RE = /^[A-Za-z0-9][A-Za-z0-9._~-]{0,79}$/;
const UTM_KEYS = Object.freeze(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']);
const SITES = Object.values(SOURCE_SITES);

const matching = (value, pattern) => (typeof value === 'string' && pattern.test(value) ? value : undefined);

/**
 * Keep only well-formed fields. The result never has a `v`; see toPayload.
 * @param {unknown} raw
 * @returns {Record<string, string>}
 */
export function cleanContext(raw) {
  const clean = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
  const get = (key) => (Object.hasOwn(raw, key) ? raw[key] : undefined);
  if (SITES.includes(get('source_site'))) clean.source_site = get('source_site');
  const type = ARTIFACT_TYPES.includes(get('artifact_type')) ? get('artifact_type') : undefined;
  const slug = matching(get('artifact_slug'), ARTIFACT_SLUG_RE);
  if (type && slug) {
    clean.artifact_type = type;
    clean.artifact_slug = slug;
  }
  const service = matching(get('service'), SERVICE_SLUG_RE);
  if (service) clean.service = service;
  for (const key of UTM_KEYS) {
    const value = matching(get(key), UTM_RE);
    if (value) clean[key] = value;
  }
  return clean;
}

/**
 * What a query string says about where the visitor came from.
 * @param {string} search for example location.search
 */
export function contextFromSearch(search) {
  const params = new URLSearchParams(search);
  const raw = {
    artifact_type: params.get('art') ?? undefined,
    artifact_slug: params.get('slug') ?? undefined,
    service: params.get('svc') ?? undefined,
  };
  for (const key of UTM_KEYS) raw[key] = params.get(key) ?? undefined;
  const sourceKey = params.get('src');
  if (sourceKey && Object.hasOwn(SOURCE_SITES, sourceKey)) raw.source_site = SOURCE_SITES[sourceKey];
  else if (raw.utm_source && Object.hasOwn(UTM_SOURCE_SITES, raw.utm_source)) raw.source_site = UTM_SOURCE_SITES[raw.utm_source];
  // Only compress after checking the complete pair. Never join on the prefix.
  if (raw.source_site === 'startaitools.com' && raw.artifact_type === 'post' &&
      matching(raw.artifact_slug, ARTIFACT_SLUG_RE)) {
    if (raw.utm_campaign === raw.artifact_slug) raw.utm_campaign = raw.artifact_slug.slice(0, 80);
    else delete raw.utm_content;
  }
  return cleanContext(raw);
}

/**
 * The later link wins, field by field. An artifact is replaced as a pair, and a link that names
 * a new source replaces the earlier source's artifact and campaign with its own.
 */
export function mergeContext(stored, incoming) {
  const before = cleanContext(stored);
  const after = cleanContext(incoming);
  const changed = (after.source_site && after.source_site !== before.source_site)
    || after.utm_source
    || after.utm_campaign
    || after.artifact_type === 'post';
  const merged = changed
    ? { ...(before.service ? { service: before.service } : {}), ...after }
    : { ...before, ...after };
  return cleanContext(merged);
}

const session = (win) => {
  try { return win?.sessionStorage ?? null; } catch { return null; }
};

/** @returns {Record<string, string>} */
export function readLeadContext(win = globalThis.window) {
  try {
    const stored = session(win)?.getItem(STORAGE_KEY);
    return stored ? cleanContext(JSON.parse(stored)) : {};
  } catch {
    return {};
  }
}

export function writeLeadContext(context, win = globalThis.window) {
  const clean = cleanContext(context);
  try {
    if (Object.keys(clean).length === 0) session(win)?.removeItem(STORAGE_KEY);
    else session(win)?.setItem(STORAGE_KEY, JSON.stringify(clean));
  } catch { /* Private browsing can refuse storage; the context is optional. */ }
  return clean;
}

/** Fold this page's query string into the session's context. Safe to call on every page. */
export function captureLeadContext(win = globalThis.window) {
  if (!win?.location) return {};
  const incoming = contextFromSearch(win.location.search);
  const params = new URLSearchParams(win.location.search);
  // Explicit campaign arrivals and cross-origin entrances start a fresh acquisition.
  // With no referrer or tags an internal continuation and a return are ambiguous.
  let external = false;
  try {
    external = !!win.document?.referrer && new URL(win.document.referrer).origin !== win.location.origin;
  } catch { /* no usable referrer */ }
  if (external || UTM_KEYS.some(key => params.has(key)) || params.get('art') === 'post') {
    return writeLeadContext(incoming, win);
  }
  const stored = readLeadContext(win);
  if (Object.keys(incoming).length === 0) return stored;
  return writeLeadContext(mergeContext(stored, incoming), win);
}

/** The `context` field of a form-service request, or undefined when there is nothing to send. */
export function toPayload(context) {
  const clean = cleanContext(context);
  return Object.keys(clean).length === 0 ? undefined : { v: LEAD_CONTEXT_VERSION, ...clean };
}

/**
 * Plain words for the visitor. A service the catalog does not know is not described.
 * @param {Record<string, string>} context
 * @param {Record<string, string>} serviceLabels slug → label
 * @returns {{ service?: string, artifact?: string }}
 */
export function describeContext(context, serviceLabels = {}) {
  const clean = cleanContext(context);
  const described = {};
  if (clean.service && Object.hasOwn(serviceLabels, clean.service)) described.service = serviceLabels[clean.service];
  if (clean.artifact_type) {
    const site = clean.source_site ? ` on ${SITE_NAMES[clean.source_site]}` : '';
    described.artifact = `the ${clean.artifact_slug} ${clean.artifact_type}${site}`;
  } else if (clean.source_site && clean.source_site !== 'intentsolutions.io') {
    described.artifact = SITE_NAMES[clean.source_site];
  }
  return described;
}

// One bounded value preserves the source/channel/article relationship in aggregate
// reports. Never copy arbitrary URL fields or form values into analytics.
export function outcomeOrigin(context, published = globalThis.document?.querySelector('meta[name="published-posts"]')?.content ?? '') {
  const clean = cleanContext(context);
  const site = clean.source_site ?? 'unattributed';
  const channel = ['linkedin', 'x', 'medium', 'substack', 'devto', 'hashnode'].includes(clean.utm_source)
    ? clean.utm_source : 'unattributed';
  const article = clean.artifact_type === 'post' && site === 'startaitools.com' &&
    published.split(' ').includes(clean.artifact_slug) ? clean.artifact_slug : 'unknown';
  const parts = [site, channel, article];
  const placements = channel === 'linkedin' ? ['li_personal', 'li_company']
    : channel === 'x' ? ['x', 'x_article'] : [channel];
  if (article !== 'unknown' && channel !== 'unattributed' && clean.utm_campaign === article.slice(0, 80)
      && placements.includes(clean.utm_content)) parts.push(clean.utm_content);
  return parts.join(':');
}
