export function ScoreToModifier(score: number): number {
  if (score <= 2) return -4;
  if (score <= 4) return -3;
  if (score <= 6) return -2;
  if (score <= 8) return -1;
  if (score <= 11) return 0;
  if (score <= 14) return 1;
  if (score <= 17) return 2;
  if (score <= 19) return 3;
  return 4;
}
