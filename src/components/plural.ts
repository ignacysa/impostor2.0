/** Polish plural: plural(1|2|5, 'hasło', 'hasła', 'haseł'). Returns the noun only. */
export function plural(count: number, one: string, few: string, many: string): string {
  if (count === 1) return one;
  const lastTwo = Math.abs(count) % 100;
  const last = lastTwo % 10;
  return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many;
}
