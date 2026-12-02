// Shared reader for the token files: every custom property, by the scope that
// declares it. Used by the contrast matrix, the brand-kit check and the
// DESIGN.md token table, so the three cannot disagree about what a token is.
//
// It models exactly what this site uses and refuses to guess beyond it:
//   - ':root' (also inside '@layer', which does not change which element a
//     declaration applies to), and
//   - '[data-surface="<name>"]'.
// A custom property declared anywhere else (a class, a media query, a
// container query) is reported in `unmodelled` with its names. Callers treat a
// token they depend on appearing there as an error, because which value a page
// then gets depends on a cascade this reader does not evaluate.
import fs from 'node:fs';

export const ROOT = ':root';

function scopeOf(selector) {
  const part = selector.trim();
  if (part === ':root' || part === 'html') return ROOT;
  const surface = part.match(/^\[data-surface=["']([a-z-]+)["']\]$/);
  return surface ? surface[1] : null;
}

/** Split CSS into rule blocks with the chain of at-rules and selectors that enclose each. */
function blocks(text) {
  const out = [];
  const stack = [];
  let buffer = '';
  for (const char of text) {
    if (char === '{') {
      stack.push({ prelude: buffer.trim(), body: '' });
      buffer = '';
    } else if (char === '}') {
      const block = stack.pop();
      if (!block) continue;
      block.body += buffer;
      buffer = '';
      out.push({ prelude: block.prelude, body: block.body, ancestors: stack.map((parent) => parent.prelude) });
    } else if (char === ';' && stack.length === 0) {
      buffer = ''; // a top-level statement such as @import; it encloses nothing
    } else if (char === ';') {
      stack[stack.length - 1].body += `${buffer};`;
      buffer = '';
    } else {
      buffer += char;
    }
  }
  return out;
}

/**
 * @returns {{
 *   scopes: Record<string, Record<string, {value: string, comment: string}>>,
 *   conflicts: {name: string, scope: string, detail: string}[],
 *   unmodelled: {name: string, where: string}[],
 * }}
 */
export function readTokens(files, { root }) {
  const scopes = { [ROOT]: {} };
  const conflicts = [];
  const unmodelled = [];
  for (const file of files) {
    const source = fs.readFileSync(new URL(file, root), 'utf8');
    // Keep a declaration's trailing same-line comment (its role); drop every other comment.
    const text = source.replace(/\/\*[\s\S]*?\*\//g, (comment, offset) => {
      const before = source.slice(0, offset);
      const line = before.slice(before.lastIndexOf('\n') + 1);
      const trailing = /--[a-zA-Z0-9_-]+\s*:[^;{}]*;\s*$/.test(line) && !comment.includes('\n');
      // Braces and semicolons inside the comment are hidden from the block splitter and restored on read.
      const hide = (s) => s.replace(/;/g, '\u0003').replace(/\{/g, '\u0004').replace(/\}/g, '\u0005');
      return trailing ? `\u0001${hide(comment.slice(2, -2).trim())}\u0002` : '';
    });
    for (const { prelude, body, ancestors } of blocks(text)) {
      // Terminated declarations, each with the role comment that follows it on
      // its line, then a last declaration left without a semicolon, if any.
      const declarations = [...body.matchAll(/(?:^|[;\s\u0002])(--[a-zA-Z0-9_-]+)\s*:\s*([^;\u0001\u0002]+);[^\S\n]*(?:\u0001([^\u0002]*)\u0002)?/g)];
      const tail = body.slice(body.lastIndexOf(';') + 1).replace(/\u0001[^\u0002]*\u0002/g, '').match(/^\s*(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+?)\s*$/);
      if (tail) declarations.push([tail[0], tail[1], tail[2], undefined]);
      if (declarations.length === 0) continue;
      // Only @layer leaves a declaration unconditional. Any other at-rule
      // (media, supports, container) makes it apply only some of the time.
      const conditional = ancestors.filter((ancestor) => ancestor.startsWith('@') && !ancestor.startsWith('@layer'));
      const nested = ancestors.filter((ancestor) => !ancestor.startsWith('@'));
      const selector = prelude.replace(/\u0001[^\u0002]*\u0002/g, '').trim();
      for (const part of selector.split(',')) {
        const scope = conditional.length || nested.length ? null : scopeOf(part);
        for (const [, name, value, comment] of declarations) {
          if (scope === null) {
            unmodelled.push({ name, where: `${file}: ${[...ancestors, part.trim()].join(' > ')}` });
            continue;
          }
          scopes[scope] ??= {};
          const existing = scopes[scope][name];
          if (existing && existing.value !== value.trim()) {
            conflicts.push({ name, scope, detail: `${name} in ${scope}: "${existing.value}" and "${value.trim()}" (${file})` });
          } else {
            const show = (s) => s.replace(/\u0003/g, ';').replace(/\u0004/g, '{').replace(/\u0005/g, '}');
            scopes[scope][name] = { value: value.trim(), comment: show(comment ?? existing?.comment ?? '').trim() };
          }
        }
      }
    }
  }
  return { scopes, conflicts, unmodelled };
}

/**
 * Follow var() references to a literal, the way the cascade does.
 *
 * A custom property is substituted on the element that DECLARES it and the
 * result is inherited. So a token declared on the surface resolves its
 * references on the surface, but a token the surface only inherits from :root
 * arrives already resolved with :root's values. Getting this wrong would
 * approve an alias such as `--caption: var(--text-primary)` on a night section
 * with night's text colour, when the page would render :root's.
 *
 * @returns {string | undefined} undefined if the token is not defined
 */
export function resolve(scopes, name, scope = ROOT, depth = 0) {
  if (depth > 16) throw new Error(`token cycle at ${name}`);
  if (!name.startsWith('--')) return name;
  const own = scopes[scope]?.[name];
  const declaredIn = own ? scope : ROOT;
  const value = (own ?? scopes[ROOT]?.[name])?.value;
  if (value === undefined) return undefined;
  const reference = value.match(/^var\(\s*(--[a-zA-Z0-9_-]+)\s*\)$/);
  return reference ? resolve(scopes, reference[1], declaredIn, depth + 1) : value;
}

/** Every token a starting token reaches through var() references, following the same scope rule. */
export function reach(scopes, name, scope = ROOT, seen = new Set()) {
  if (!name.startsWith('--') || seen.has(`${scope} ${name}`)) return seen;
  seen.add(`${scope} ${name}`);
  const own = scopes[scope]?.[name];
  const declaredIn = own ? scope : ROOT;
  const value = (own ?? scopes[ROOT]?.[name])?.value ?? '';
  for (const match of value.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)/g)) reach(scopes, match[1], declaredIn, seen);
  return seen;
}

/** A colour literal as channels in 0..255 and alpha in 0..1, clamped as a browser clamps. */
export function parseColour(raw) {
  const clamp = (value) => Math.min(255, Math.max(0, value));
  const hex = raw.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
    return { rgb: [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)), alpha: 1 };
  }
  const rgb = raw.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:\s*[/,]\s*([\d.]+%?))?\s*\)$/);
  if (rgb) {
    const alpha = rgb[4] === undefined ? 1 : rgb[4].endsWith('%') ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4]);
    return { rgb: [1, 2, 3].map((i) => clamp(parseInt(rgb[i], 10))), alpha: Math.min(1, Math.max(0, alpha)) };
  }
  return null;
}
