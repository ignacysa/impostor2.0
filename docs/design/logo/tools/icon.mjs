import fs from 'node:fs';
import { style, jesterDefs, ring } from './build.mjs';
// Adaptive icon foreground: 108x108, content within central 66 (r <= 33 from centre)
const s = 33 / 226;
const body = `<defs>${jesterDefs}</defs><g transform="translate(54 54) scale(${+s.toFixed(5)})">
<circle class="pa k" r="226" style="stroke-width:9"/>${ring}</g>`;
fs.writeFileSync('icon-foreground.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108">${style}${body}</svg>\n`);
// preview: oxblood background + circular launcher mask (72dp visible of 108)
const b64 = Buffer.from(fs.readFileSync('icon-foreground.svg')).toString('base64');
fs.writeFileSync('icon-preview.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="18 18 72 72"><clipPath id="m"><circle cx="54" cy="54" r="36"/></clipPath><g clip-path="url(#m)"><rect width="108" height="108" fill="#8B2A1F"/><image href="data:image/svg+xml;base64,${b64}" width="108" height="108"/></g></svg>`);
