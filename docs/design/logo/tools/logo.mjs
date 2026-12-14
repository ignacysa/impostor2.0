import fs from 'node:fs';
import { style, emblemBody } from './build.mjs';
import { G, width, glyph } from './word.mjs';
const f = v => +v.toFixed(1);
// --- arched ribbon (smile), centre above ---
const W = 576, CX = W / 2, CY = -330, RT = 798, RB = 880, RL = 864; // top edge, bottom edge, text baseline radius
const pt = (r, deg) => { const a = deg * Math.PI / 180; return [f(CX + r * Math.sin(a)), f(CY + r * Math.cos(a))]; };
const P = p => p.join(' ');
const word = 'IMPOSTOR', GAP = 9, CAP = 52, sc = CAP / 100;
const tw = width(word, GAP) * sc;               // arc length of text at baseline
const halfText = tw / 2 / RL * 180 / Math.PI;    // degrees
const E = halfText + 2.6;                         // ribbon half-angle
const arc = (r, a0, a1, sweep) => `A${r} ${r} 0 0 ${sweep} ${P(pt(r, a1))}`;
// band: top edge from left(+E) to right(-E)?  angle +deg -> x right. go left->right along top edge
const band = `M${P(pt(RT, -E))} ${arc(RT, -E, E, 0)} L${P(pt(RB, E))} ${arc(RB, E, -E, 1)} Z`;
// tails: behind band ends, shifted down (larger r) and outward, with V notch
const tail = s => { // s = +1 right, -1 left
  const a0 = s * (E - 4), a1 = s * (E + 3.6), r0 = RT + 34, r1 = RB + 34, mid = (r0 + r1) / 2;
  return `M${P(pt(r0, a0))} L${P(pt(r0, a1))} L${P(pt(mid, s * (E + 1.8)))} L${P(pt(r1, a1))} L${P(pt(r1, a0))} Z`;
};
const fold = s => `M${P(pt(RB, s * E))} L${P(pt(RB + 34, s * (E - 4)))} L${P(pt(RB, s * (E - 4)))} Z`;
const cls = sw => `ink t w${sw}`;
let x = -tw / 2, letters = '';
for (const c of word) {
  const w = G[c][0] * sc, mid = x + w / 2, deg = mid / RL * 180 / Math.PI;
  const [px, py] = pt(RL, deg);
  letters += `<g transform="translate(${px} ${py}) rotate(${f(-deg)}) scale(${sc}) translate(${f(-G[c][0] / 2)} -100)">${glyph(c, cls)}</g>`;
  x += w + GAP * sc;
}
// "2.0" outlined gold digits, centred under ribbon
const v = '2.0', VG = 10, vs = 0.64, vw = width(v, VG) * vs; let vx = CX - vw / 2, ver = '', verIn = '';
for (const c of v) {
  const t = `translate(${f(vx)} ${RB + CY + 24}) scale(${vs})`;
  ver += `<g transform="${t}">${glyph(c, sw => `ink t rc w${sw + 12}`)}</g>`;
  verIn += `<g transform="${t}">${glyph(c, sw => `go t rc w${sw}`)}</g>`;
  vx += (G[c][0] + VG) * vs;
}
const widths = new Set(); for (const c in G) for (const [, sw] of G[c][1]) { widths.add(sw); widths.add(sw + 12); }
const wcss = [...widths].sort((a, b) => a - b).map(w => `.w${w}{stroke-width:${w}}`).join('');
const st = style.replace('</style>', `.t{fill:none;stroke-linejoin:round}.rc{stroke-linecap:round}${wcss}</style>`);
const body = `<g transform="translate(${CX - 240} 0) scale(.9375)">${emblemBody}</g>
<path class="ox k" d="${tail(-1)}"/><path class="ox k" d="${tail(1)}"/>
<path class="ink k" d="${fold(-1)}"/><path class="ink k" d="${fold(1)}"/>
<path class="pa k" d="${band}" style="stroke-width:7"/>
${letters}
${ver}${verIn}`;
fs.writeFileSync('logo.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${process.env.H || 660}">${st}${body}</svg>\n`);
console.log({ tw, E, tailX: pt(RB + 34, E + 3.6), tailX2: pt(RT + 34, E + 3.6) });
