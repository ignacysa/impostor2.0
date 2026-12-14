import fs from 'node:fs';
const f = v => +v.toFixed(1);
const rot = (p, a) => { a *= Math.PI / 180; return [f(p[0]*Math.cos(a)-p[1]*Math.sin(a)), f(p[0]*Math.sin(a)+p[1]*Math.cos(a))]; };
const HIP = [0, -86], LEAN = +(process.env.LEAN || -11);
const SC = +(process.env.SC || 1.18);
const leanP = p => { const q = rot([(p[0]-HIP[0])*SC, (p[1]-HIP[1])*SC], LEAN); return [f(q[0]+HIP[0]), f(q[1]+HIP[1])]; };
const SL = leanP([-29, -121]), SR = leanP([29, -121]);
const R = +(process.env.R || 112); let PSI = 50, best = 1e9;
for (let a = 40; a <= 70; a += 0.5) { const h = [R*Math.sin(a*Math.PI/180), -R*Math.cos(a*Math.PI/180)]; const l = rot(h, -120); const d = Math.abs(Math.hypot(h[0]-SR[0], h[1]-SR[1]) - Math.hypot(l[0]-SL[0], l[1]-SL[1])); if (d < best) { best = d; PSI = a; } }
const HR = [f(R*Math.sin(PSI*Math.PI/180)), f(-R*Math.cos(PSI*Math.PI/180))];
const HL = rot(HR, -120);
const back = (h, s, d) => { const dx = s[0]-h[0], dy = s[1]-h[1], L = Math.hypot(dx, dy); return [f(h[0]+dx/L*d), f(h[1]+dy/L*d)]; };
const hR = back(HR, SR, 7), hL = back(HL, SL, 7);
const ctrl = (a, b, bulge) => { const ra = Math.hypot(...a), rb = Math.hypot(...b); const ang = Math.atan2(a[1]+b[1], a[0]+b[0]); const rm = (ra+rb)/2 + bulge; const t = [rm*Math.cos(ang), rm*Math.sin(ang)]; return [f(2*t[0]-(a[0]+b[0])/2), f(2*t[1]-(a[1]+b[1])/2)]; };
const BUL = +(process.env.BUL || 6);
const cR = ctrl(SR, hR, BUL), cL = ctrl(SL, hL, BUL);
const P = p => p.join(' ');
export const geo = { PSI, HR, HL, SL, SR, hR, hL, cR, cL };

export const style = `<style>.pa{fill:#F2E3C2}.ink{fill:#2E1F17;stroke:#2E1F17}.ox{fill:#8B2A1F;stroke:#8B2A1F}.go{fill:#C8902C;stroke:#C8902C}.gr{fill:#4A5E3A;stroke:#4A5E3A}.k{stroke:#2E1F17;stroke-width:7;stroke-linejoin:round;stroke-linecap:round}.lk{fill:none;stroke:#2E1F17;stroke-width:31;stroke-linecap:round;stroke-linejoin:round}.lc{fill:none;stroke-width:19;stroke-linecap:round;stroke-linejoin:round}.ak{fill:none;stroke:#2E1F17;stroke-width:29;stroke-linecap:round;stroke-linejoin:round}.ac{fill:none;stroke-width:17;stroke-linecap:round;stroke-linejoin:round}.ln{fill:none;stroke:#2E1F17;stroke-width:5;stroke-linecap:round}</style>`;

const legL = 'M-12 -84 Q-13 -64 -9 -48';
const legR = 'M12 -84 Q32 -84 40 -74 Q43 -64 37 -56';
const armR = `M${P(SR)} Q${P(cR)} ${P(hR)}`;
const armL = `M${P(SL)} Q${P(cL)} ${P(hL)}`;

const jester = `<g id="j">
<path class="lk" d="${legL}"/><path class="lc gr" d="${legL}"/>
<path class="lk" d="${legR}"/><path class="lc ox" d="${legR}"/>
<path class="ink k" d="M-2 -48 Q0 -37 -10 -35 L-34 -35 Q-48 -37 -48 -50 Q-47 -58 -40 -56 Q-42 -47 -34 -47 Z"/>
<path class="ink k" d="M30 -58 Q33 -48 42 -48 L54 -50 Q66 -54 66 -66 Q64 -73 58 -69 Q57 -61 48 -61 L38 -62 Z"/>
<path class="ak" d="${armL}"/><path class="ac gr" d="${armL}"/>
<path class="ak" d="${armR}"/><path class="ac ox" d="${armR}"/>
<circle class="pa k" cx="${hL[0]}" cy="${hL[1]}" r="10"/>
<circle class="pa k" cx="${hR[0]}" cy="${hR[1]}" r="10"/>
<g transform="translate(${P(HIP)}) rotate(${LEAN}) scale(${SC}) translate(${-HIP[0]} ${-HIP[1]})">
<path class="ox k" d="M0 -128 L-30 -124 Q-23 -104 -22 -96 L-34 -76 L-21 -81 L-11 -72 L0 -80 Z"/>
<path class="gr k" d="M0 -128 L30 -124 Q23 -104 22 -96 L34 -76 L21 -81 L11 -72 L0 -80 Z"/>
<path class="go k" d="M-42 -128 L-30 -118 L-22 -130 L-10 -118 L0 -130 L10 -118 L22 -130 L30 -118 L42 -128 Q24 -140 0 -140 Q-24 -140 -42 -128 Z"/>
<circle class="pa k" cx="0" cy="-154" r="20"/>
<circle class="ink" cx="-7" cy="-155" r="3.2"/><circle class="ink" cx="7" cy="-155" r="3.2"/>
<path class="ln" d="M-8 -146 Q0 -140 8 -146"/>
<path class="ox k" d="M-16 -166 Q-36 -192 -72 -180 Q-80 -176 -76 -166 Q-46 -174 -28 -156 Z"/>
<path class="gr k" d="M16 -166 Q36 -192 72 -180 Q80 -176 76 -166 Q46 -174 28 -156 Z"/>
<path class="go k" d="M-12 -170 Q-12 -194 10 -202 Q20 -204 22 -196 Q4 -190 12 -170 Z"/>
<path class="go k" d="M-24 -158 Q-24 -176 0 -176 Q24 -176 24 -158 Q0 -165 -24 -158 Z"/>
<circle class="go k" cx="-79" cy="-164" r="9"/><circle class="go k" cx="79" cy="-164" r="9"/><circle class="go k" cx="27" cy="-194" r="9"/>
</g>
</g>`;

export const jesterDefs = jester;
export const ring = `<circle class="go k" r="28"/><circle class="ink" r="8"/>
<path id="dm" class="go k" d="M0 -214 L13 -192 L0 -170 L-13 -192 Z" transform="rotate(60)"/><use href="#dm" transform="rotate(120)"/><use href="#dm" transform="rotate(240)"/>
<use href="#j"/><use href="#j" transform="rotate(120)"/><use href="#j" transform="rotate(240)"/>`;
export const emblemBody = `<defs>${jester}</defs>
<circle class="ox k" cx="256" cy="256" r="246" style="stroke-width:8"/>
<circle class="pa k" cx="256" cy="256" r="226"/>
<g transform="translate(256 256)">${ring}</g>`;

const svg = (vb, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${style}${body}</svg>\n`;
fs.writeFileSync('emblem.svg', svg('0 0 512 512', emblemBody));
console.log(geo);
