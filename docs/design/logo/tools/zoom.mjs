// make a nearest-neighbour enlarged view of a small PNG for inspection
import { Resvg } from '@resvg/resvg-js'; import fs from 'node:fs';
const [,, inp, out, k] = process.argv; const b64 = fs.readFileSync(inp).toString('base64');
const s = +k || 6;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${48*s*2+20}" height="${48*s}"><image href="data:image/png;base64,${b64}" width="${48*s}" height="${48*s}" style="image-rendering:optimizeSpeed"/><rect x="${48*s+20}" width="${48*s}" height="${48*s}" fill="#fff"/><image x="${48*s+20+48*s/2-24}" y="${48*s/2-24}" href="data:image/png;base64,${b64}" width="48" height="48"/></svg>`;
fs.writeFileSync(out, new Resvg(svg).render().asPng());
