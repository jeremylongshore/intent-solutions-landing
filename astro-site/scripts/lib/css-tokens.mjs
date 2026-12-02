// Shared reader for the token files: every custom property, by the selector
// scope that declares it. Used by the contrast matrix, the brand-kit check and
// the DESIGN.md token table, so the three cannot disagree about what a token is.
import fs from 'node:fs';

const ROOT = ':root';

/** Normalise a selector list to the scopes this site uses: ':root' or a data-surface name. */
function scopesOf(selector) {
  return selector
    .split(',')
    .map((part) => part.trim())
    .map((part) => {
      if (part === ':root' || part === 'html') return ROOT;
      const surface = part.match(/^\[data-surface=["']([a-z-]+)["']\]$/);
      return surface ? surface[1] : null;
    });
}

/**
 * Parse custom-property declarations out of CSS text.
 * @returns {{ scopes: Record<string, Record<string, {value: string, comment: string}>>, conflicts: string[], unknown: string[] }}
 */
export function readTokens(files, { root }) {
  const scopes = { [ROOT]: {} };
  const conflicts = [];
  const unknown = [];
  for (const file of files) {
    const source = fs.readFileSync(new URL(file, root), 'utf8');
    // Keep a declaration's trailing same-line comment (its role); drop every other comment.
    const text = source.replace(/\/\*[\s\S]*?\*\//g, (comment, offset) => {
      const before = source.slice(0, offset);
      const lineStart = before.lastIndexOf('\n') + 1;
      const onDeclarationLine = /--[a-zA-Z0-9_-]+\s*:[^;{}]*;\s*$/.test(before.slice(lineStart));
      return onDeclarationLine && !comment.includes('\n') ? `/*ROLE:${comment.slice(2, -2).trim()}*/` : '';
    });
    // Walk top-level and one-level-nested rule blocks (@layer x { :root { ... } }).
    const blockPattern = /([^{}]+)\{([^{}]*)\}/g;
    for (const match of text.matchAll(blockPattern)) {
      const selector = match[1].replace(/\/\*ROLE:[^*]*\*\//g, '').trim().split('{').pop().trim();
      const body = match[2];
      const declarations = [...body.matchAll(/(--[a-zA-Z0-9_-]+)\s*:\s*([^;{}]+?)\s*(?:;|$)\s*(?:\/\*ROLE:([^*]*)\*\/)?/g)];
      if (declarations.length === 0) continue;
      for (const scope of scopesOf(selector)) {
        if (scope === null) {
          unknown.push(`${file}: custom properties declared under "${selector}"`);
          continue;
        }
        scopes[scope] ??= {};
        for (const [, name, value, comment] of declarations) {
          const existing = scopes[scope][name];
          if (existing && existing.value !== value) conflicts.push(`${name} in ${scope}: "${existing.value}" and "${value}" (${file})`);
          else scopes[scope][name] = { value, comment: (comment ?? existing?.comment ?? '').trim() };
        }
      }
    }
  }
  return { scopes, conflicts, unknown };
}

/** The raw declared value of a token in a scope, falling back to :root as the cascade does. */
export function declared(scopes, name, scope = ROOT) {
  return scopes[scope]?.[name]?.value ?? scopes[ROOT]?.[name]?.value;
}

/** Follow var() references to a literal. Returns undefined if the token is not defined. */
export function resolve(scopes, name, scope = ROOT, depth = 0) {
  if (depth > 12) throw new Error(`token cycle at ${name}`);
  const value = name.startsWith('--') ? declared(scopes, name, scope) : name;
  if (value === undefined) return undefined;
  const reference = value.match(/^var\(\s*(--[a-zA-Z0-9_-]+)\s*\)$/);
  return reference ? resolve(scopes, reference[1], scope, depth + 1) : value;
}

/** Every token reached from a starting token through var() references, in a scope. */
export function reach(scopes, name, scope = ROOT, seen = new Set()) {
  if (!name.startsWith('--') || seen.has(name)) return seen;
  seen.add(name);
  for (const match of (declared(scopes, name, scope) ?? '').matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)/g)) reach(scopes, match[1], scope, seen);
  return seen;
}

export function parseColour(raw) {
  const hex = raw.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
    return { rgb: [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)), alpha: 1 };
  }
  const rgb = raw.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:\s*[/,]\s*([\d.]+%?))?\s*\)$/);
  if (rgb) {
    const alpha = rgb[4] === undefined ? 1 : rgb[4].endsWith('%') ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4]);
    return { rgb: [1, 2, 3].map((i) => parseInt(rgb[i], 10)), alpha };
  }
  return null;
}
