// @ts-check
import { defineConfig } from 'astro/config';
import { readdirSync, readFileSync } from 'node:fs';

import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { staticPages } from './src/data/site-map.mjs';

const SITE = 'https://intentsolutions.io';
const SITE_HOST = 'intentsolutions.io';

// Field-note posts are intentional cross-posts: each carries an off-domain
// `canonical:` pointing at startaitools.com (the canonical publisher). They
// legitimately render here but must NOT be advertised for indexing — Google
// would (correctly) flag them as "Alternate page with proper canonical tag".
// We read frontmatter at config-load and build the set of /field-notes/<slug>/
// URLs whose canonical host is off-domain, then reject them in the sitemap
// `filter`. Self-canonical (or canonical-less, defaults to on-domain) posts and
// the /field-notes/ index stay in the sitemap.
function offDomainFieldNoteUrls() {
  // URL object keeps path construction cross-platform; readdir/readFile accept it.
  const dir = new URL('./src/content/field-notes/', import.meta.url);
  /** @type {Set<string>} */
  const excluded = new Set();
  let files;
  try {
    files = readdirSync(dir).filter((f) => f.endsWith('.md') || f.endsWith('.mdx'));
  } catch {
    return excluded;
  }
  for (const file of files) {
    const slug = file.replace(/\.mdx?$/, '');
    let raw;
    try {
      raw = readFileSync(new URL(file, dir), 'utf8');
    } catch {
      continue;
    }
    const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!fm) continue;
    const canonMatch = fm[1].match(/^canonical:\s*["']?([^"'\n]+)["']?\s*$/m);
    if (!canonMatch) continue; // no canonical → treated as self-canonical, keep
    let host;
    try {
      host = new URL(canonMatch[1].trim()).host;
    } catch {
      continue;
    }
    if (host !== SITE_HOST) {
      excluded.add(`${SITE}/field-notes/${slug}/`);
    }
  }
  return excluded;
}

const offDomainPosts = offDomainFieldNoteUrls();

// Utility / non-indexable pages that should never appear in the sitemap.
const EXCLUDED_PATHS = new Set([
  `${SITE}/thank-you/`,
  `${SITE}/404/`,
  `${SITE}/a2a/`,
  `${SITE}/agents/`,
  `${SITE}/ai-agents/`,
  `${SITE}/ai-models/`,
  `${SITE}/applications/`,
  `${SITE}/automation/`,
  `${SITE}/cloud/`,
  `${SITE}/colab/`,
  `${SITE}/infrastructure/`,
  `${SITE}/intel-engine/`,
  `${SITE}/private-ai/`,
  `${SITE}/resellers/`,
  `${SITE}/security-compliance/`,
]);

// https://astro.build/config
export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: { format: 'directory' },

  // iOS Safari fails to render single HTML lines longer than ~5000 chars.
  // Same rationale as tonsofskills.com — trade a few KB of gzipped bytes for
  // safe rendering on every device. Enforced by the deploy-vps.yml line-length
  // guardrail.
  compressHTML: false,

  integrations: [
    react(),
    sitemap({
      // Standalone public/ HTML that the route contract marks indexable (the
      // operating atlas chapters). Astro does not route these, so list them.
      customPages: staticPages.filter((page) => page.index === true).map((page) => `${SITE}${page.path}`),
      filter: (page) =>
        !EXCLUDED_PATHS.has(page) &&
        !page.startsWith(`${SITE}/learn/`) &&
        !offDomainPosts.has(page),
    }),
  ],

  // Code blocks in field notes are night chips coloured by the site's own tokens. The
  // css-variables theme emits var(--astro-code-*) for every token colour; those variables are
  // set in src/styles/global.css from Tier 2 tokens, so code colours are covered by the
  // contrast matrix like any other pair. The transformer marks each block as a night card so
  // the surface tokens resolve on the block itself.
  markdown: {
    shikiConfig: {
      theme: 'css-variables',
      transformers: [
        {
          name: 'night-card-surface',
          pre(node) {
            node.properties['data-surface'] = 'night';
            node.properties['data-region'] = 'card';
          },
        },
      ],
    },
  },

  vite: {
    plugins: [tailwindcss()]
  }
});
