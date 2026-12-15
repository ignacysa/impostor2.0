// Flattens docs/design/logo/icon-foreground.svg into an Android VectorDrawable.
// Handles exactly what that file uses: <style> class rules, <g>, <use href>,
// <path> (M/L/Q/Z absolute), <circle>, transforms translate/rotate/scale.
// All transforms are similarities (uniform scale), so circles stay circles
// and stroke widths scale by a single factor.
// usage: node svg2vd.mjs in.svg out.xml out-flat.svg
import fs from 'node:fs';

const [, , inp, outVd, outSvg] = process.argv;
const src = fs.readFileSync(inp, 'utf8');

// ---- CSS ----
const css = src.match(/<style>([\s\S]*?)<\/style>/)[1];
const rules = []; // in source order
for (const m of css.matchAll(/\.([\w-]+)\s*\{([^}]*)\}/g)) {
  const decl = {};
  for (const d of m[2].split(';')) {
    const [k, v] = d.split(':').map((s) => s && s.trim());
    if (k) decl[k] = v;
  }
  rules.push({ cls: m[1], decl });
}
const styleFor = (classes, inline) => {
  const st = { fill: '#000000', stroke: 'none', 'stroke-width': '1', 'stroke-linecap': 'butt', 'stroke-linejoin': 'miter' };
  for (const r of rules) if (classes.includes(r.cls)) Object.assign(st, r.decl); // cascade: later rule wins
  if (inline) for (const d of inline.split(';')) { const [k, v] = d.split(':').map((s) => s.trim()); if (k) st[k] = v; }
  return st;
};

// ---- XML (tiny parser, enough for this file) ----
const body = src.replace(/<style>[\s\S]*?<\/style>/, '').replace(/<title>[\s\S]*?<\/title>/, '').replace(/<desc>[\s\S]*?<\/desc>/, '');
const root = { tag: 'root', attrs: {}, children: [] };
const stack = [root];
for (const m of body.matchAll(/<(\/?)([\w:]+)([^>]*?)(\/?)>/g)) {
  const [, close, tag, rawAttrs, selfClose] = m;
  if (close) { stack.pop(); continue; }
  const attrs = {};
  for (const a of rawAttrs.matchAll(/([\w:-]+)="([^"]*)"/g)) attrs[a[1]] = a[2];
  const node = { tag, attrs, children: [] };
  stack.at(-1).children.push(node);
  if (!selfClose) stack.push(node);
}
const byId = {};
(function index(n) { if (n.attrs.id) byId[n.attrs.id] = n; n.children.forEach(index); })(root);

// ---- affine matrices [a b c d e f] ----
const mul = (m, n) => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
const I = [1, 0, 0, 1, 0, 0];
const parseTransform = (t) => {
  let m = I;
  if (!t) return m;
  for (const f of t.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const v = f[2].trim().split(/[\s,]+/).map(Number);
    let n;
    if (f[1] === 'translate') n = [1, 0, 0, 1, v[0], v[1] ?? 0];
    else if (f[1] === 'scale') n = [v[0], 0, 0, v[1] ?? v[0], 0, 0];
    else if (f[1] === 'rotate') {
      if (v.length > 1) throw new Error('rotate(a,cx,cy) unsupported');
      const r = (v[0] * Math.PI) / 180;
      n = [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0];
    } else throw new Error('unsupported transform ' + f[1]);
    m = mul(m, n);
  }
  return m;
};
const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const scaleOf = (m) => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));

const r2 = (n) => { const s = (Math.round(n * 100) / 100).toString(); return s === '-0' ? '0' : s; };
const pt = (m, x, y) => apply(m, x, y).map(r2).join(',');

const out = []; // {d, st, k}
function walk(n, m) {
  const mm = mul(m, parseTransform(n.attrs.transform));
  if (n.tag === 'g' || n.tag === 'svg' || n.tag === 'root') { n.children.forEach((c) => walk(c, mm)); return; }
  if (n.tag === 'defs') return;
  if (n.tag === 'use') { walk(byId[n.attrs.href.slice(1)], mm); return; }
  const st = styleFor((n.attrs.class || '').split(/\s+/), n.attrs.style);
  let d;
  if (n.tag === 'path') {
    const toks = n.attrs.d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g);
    const parts = [];
    let i = 0;
    while (i < toks.length) {
      const c = toks[i++];
      if (!/[MLQZ]/.test(c)) throw new Error('unsupported path command ' + c);
      const k = { M: 1, L: 1, Q: 2, Z: 0 }[c];
      const pts = [];
      for (let j = 0; j < k; j++) { pts.push(pt(mm, +toks[i], +toks[i + 1])); i += 2; }
      parts.push(c + pts.join(' '));
      // implicit repeats not used in this file
      if (i < toks.length && !/[A-Za-z]/.test(toks[i])) throw new Error('implicit command repeat unsupported');
    }
    d = parts.join('');
  } else if (n.tag === 'circle') {
    const [cx, cy] = apply(mm, +(n.attrs.cx || 0), +(n.attrs.cy || 0));
    const r = +n.attrs.r * scaleOf(mm);
    d = `M${r2(cx - r)},${r2(cy)}A${r2(r)},${r2(r)} 0 1,0 ${r2(cx + r)},${r2(cy)}A${r2(r)},${r2(r)} 0 1,0 ${r2(cx - r)},${r2(cy)}Z`;
  } else throw new Error('unsupported element ' + n.tag);
  out.push({ d, st, k: scaleOf(mm) });
}
walk(root, I);

const hex = (c) => c.toUpperCase();
let vd = `<?xml version="1.0" encoding="utf-8"?>
<!-- Generated from docs/design/logo/icon-foreground.svg (adaptive icon foreground, 108x108,
     content inside the central 66dp circle). Transforms, <use> and CSS classes are flattened.
     Do not edit by hand: regenerate from the SVG. -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
`;
let svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108">\n';
for (const { d, st, k } of out) {
  const a = [`android:pathData="${d}"`];
  const s = [`d="${d}"`];
  if (st.fill !== 'none') { a.push(`android:fillColor="${hex(st.fill)}"`); s.push(`fill="${st.fill}"`); } else s.push('fill="none"');
  if (st.stroke !== 'none') {
    const w = r2(+st['stroke-width'] * k);
    a.push(`android:strokeColor="${hex(st.stroke)}"`, `android:strokeWidth="${w}"`);
    s.push(`stroke="${st.stroke}"`, `stroke-width="${w}"`);
    if (st['stroke-linecap'] !== 'butt') { a.push(`android:strokeLineCap="${st['stroke-linecap']}"`); s.push(`stroke-linecap="${st['stroke-linecap']}"`); }
    if (st['stroke-linejoin'] !== 'miter') { a.push(`android:strokeLineJoin="${st['stroke-linejoin']}"`); s.push(`stroke-linejoin="${st['stroke-linejoin']}"`); }
  }
  vd += `    <path\n        ${a.join('\n        ')} />\n`;
  svg += `  <path ${s.join(' ')}/>\n`;
}
vd += '</vector>\n';
svg += '</svg>\n';
fs.writeFileSync(outVd, vd);
fs.writeFileSync(outSvg, svg);
console.log('paths:', out.length, 'vd bytes:', vd.length);
