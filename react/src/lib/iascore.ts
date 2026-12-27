
export interface IaOf {
  n: number;
  src: string;
}

export function consensusOf(b: { score?: unknown; scoreSource?: unknown }): IaOf | null {
  const raw = b && typeof b === 'object' ? b.score : undefined;
  const nm = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number(raw.replace(',', '.')) : NaN;
  if (typeof nm !== 'number' || isNaN(nm) || nm <= 0) return null;
  const src = typeof b.scoreSource === 'string' && b.scoreSource ? b.scoreSource : '';
  return { n: nm, src: src };
}
