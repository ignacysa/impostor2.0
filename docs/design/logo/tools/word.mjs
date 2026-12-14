// Glyphs: cap height 100 (y 0 top .. 100 baseline), monoline-with-contrast slab capitals drawn as stroked paths.
// each glyph: [advance width, [[d, strokeWidth], ...]]
export const G = {
  I: [40, [['M20 0V100', 18], ['M3 4H37M3 96H37', 8]]],
  M: [96, [['M10 0V100M86 0V100', 15], ['M10 4L48 96L86 4', 13], ['M0 96H22M74 96H96M0 4H12M84 4H96', 8]]],
  P: [72, [['M13 0V100', 18], ['M13 9H42Q66 9 66 31Q66 54 42 54H13', 14], ['M0 96H30M0 4H13', 8]]],
  O: [82, [['M41 9Q72 9 72 50Q72 91 41 91Q10 91 10 50Q10 9 41 9Z', 17]]],
  S: [70, [['M60 22Q55 9 36 9Q11 9 11 29Q11 45 35 50Q62 55 62 72Q62 91 35 91Q14 91 8 76', 15], ['M60 4V26M8 72V96', 8]]],
  T: [80, [['M3 9H77', 15], ['M40 9V100', 18], ['M24 96H56M4 0V26M76 0V26', 8]]],
  R: [80, [['M13 0V100', 18], ['M13 9H42Q66 9 66 31Q66 54 42 54H13', 14], ['M38 54L66 98', 16], ['M0 96H30M0 4H13M56 96H80', 8]]],
  2: [66, [['M9 28Q11 8 34 8Q58 8 58 30Q58 48 34 66L10 90', 15], ['M8 92H60', 15]]],
  '.': [24, [['M12 88V89', 20]]],
  0: [64, [['M32 9Q56 9 56 50Q56 91 32 91Q8 91 8 50Q8 9 32 9Z', 15]]],
};
export const width = (s, gap) => [...s].reduce((a, c) => a + G[c][0], 0) + gap * (s.length - 1);
// glyph markup; cls(sw) returns class string for stroke width sw
export const glyph = (c, cls) => G[c][1].map(([d, sw]) => `<path class="${cls(sw)}${c === '.' ? ' rc' : ''}" d="${d}"/>`).join('');
