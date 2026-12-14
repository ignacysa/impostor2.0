import { Resvg } from '@resvg/resvg-js';
import fs from 'node:fs';
// usage: node render.mjs in.svg out.png width [bg]
const [,, inp, out, w, bg] = process.argv;
const svg = fs.readFileSync(inp, 'utf8');
const r = new Resvg(svg, { fitTo: { mode: 'width', value: +w }, background: bg || undefined });
fs.writeFileSync(out, r.render().asPng());
console.log('ok', out);
