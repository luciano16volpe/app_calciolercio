import type { PlayerWrap } from './playerWrap';

export type WrapPage =
  | { kind: 'cover' | 'impact' | 'record' | 'pairs' | 'votes'; label: string }
  | { kind: 'awards'; label: string; items: PlayerWrap['awards'] }
  | { kind: 'feats'; label: string; items: PlayerWrap['feats'] };

const chunks = <T,>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size));

/** Ogni pagina contiene solo il materiale che può stare in uno schermo piccolo. */
export function wrapPages(wrap: PlayerWrap): WrapPage[] {
  const pages: WrapPage[] = [{ kind: 'cover', label: 'La tua stagione' }];
  if ((wrap.stats?.pres ?? 0) > 0) {
    pages.push({ kind: 'impact', label: 'Il tuo impatto' }, { kind: 'record', label: 'I tuoi risultati' });
  }
  if (Object.values(wrap.pairs).some(Boolean)) pages.push({ kind: 'pairs', label: 'Le tue coppie' });
  if (wrap.timeline.some((match) => match.vote !== null || match.editorVote !== null)) pages.push({ kind: 'votes', label: 'Andamento dei voti' });
  const awardPages = chunks(wrap.awards, 2);
  awardPages.forEach((items, index) => pages.push({ kind: 'awards', label: awardPages.length > 1 ? `Premi ${index + 1}/${awardPages.length}` : 'I tuoi premi', items }));
  chunks(wrap.feats, 4).forEach((items, index, all) => pages.push({ kind: 'feats', label: all.length > 1 ? `Imprese ${index + 1}/${all.length}` : 'Le tue imprese', items }));
  return pages;
}
