import { Resvg } from '@resvg/resvg-js'; import fs from 'node:fs';
const files = process.argv.slice(3); const n = files.length, w = 256;
const imgs = files.map((p, i) => `<image x="${i * (w + 8)}" href="data:image/png;base64,${fs.readFileSync(p).toString('base64')}" width="${w}" height="${w}"/>`).join('');
fs.writeFileSync(process.argv[2], new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${n * (w + 8)}" height="${w}">${imgs}</svg>`).render().asPng());
