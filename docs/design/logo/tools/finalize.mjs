import fs from 'node:fs';
const OUT = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'); // docs/design/logo/
const pretty = svg => {
  const style = svg.match(/<style>([\s\S]*?)<\/style>/)[1];
  const css = '<style>\n' + style.replace(/\}/g, '}\n').trim().split('\n').map(l => '  ' + l).join('\n') + '\n</style>';
  const tokens = svg.replace(/<style>[\s\S]*?<\/style>/, '\n@@STYLE@@\n').replace(/>\s*</g, '>\n<').split('\n');
  let d = 0; const out = [];
  for (let t of tokens) {
    t = t.trim(); if (!t) continue;
    if (t.startsWith('</')) d--;
    out.push('  '.repeat(Math.max(d, 0)) + t);
    if (/^<[a-zA-Z][^>]*[^/]>$/.test(t) && !/<\/[a-z]+>$/.test(t)) d++;
  }
  return out.join('\n').replace('@@STYLE@@', css.split('\n').map((l, i) => (i ? '  ' : '') + l).join('\n')) + '\n';
};
const head = (title, note) => `<title>${title}</title>\n<desc>${note}</desc>`;
const files = {
  'emblem.svg': ['Impostor 2.0 – emblemat', 'Trzech błaznów tańczących w kole. Jedna figura (#j) obrócona o 0, 120 i 240 stopni. Kolory w klasach: .ink atrament, .ox bordo, .go musztarda, .gr zieleń, .pa papier.'],
  'logo.svg': ['Impostor 2.0 – logo', 'Emblemat z napisem IMPOSTOR na wstędze i 2.0. Litery narysowane jako ścieżki, bez zależności od fontów.'],
  'icon-foreground.svg': ['Impostor 2.0 – ikona (warstwa pierwszoplanowa)', 'Adaptive icon foreground 108x108, treść w centralnym kole o średnicy 66. Tło warstwy: #8B2A1F.'],
};
for (const [f, [t, n]] of Object.entries(files)) {
  let s = fs.readFileSync(f, 'utf8').trim();
  s = s.replace(/^(<svg[^>]*?)>/, '$1 role="img">' + head(t, n));
  fs.writeFileSync(OUT + f, pretty(s));
}
console.log('written');
