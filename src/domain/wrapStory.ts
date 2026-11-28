import type { PlayerWrap } from './playerWrap';

export interface WrapStory {
  headline: string;
  spotlight: { value: string; label: string; sentence: string };
  winRate: number;
}

/** Un filo narrativo basato sui numeri reali, anche senza pagelle o premi. */
export function wrapStory(wrap: PlayerWrap): WrapStory {
  const s = wrap.stats;
  const pres = s?.pres ?? 0;
  const wins = s?.w ?? 0;
  const goals = s?.goals ?? 0;
  const assists = s?.assist ?? 0;
  const metas = s?.meta ?? 0;
  const winRate = pres ? Math.round(wins / pres * 100) : 0;
  const hasAward = wrap.awards.some((award) => !award.shame);
  const headline = hasAward ? 'Una stagione da ricordare.'
    : goals + assists >= 5 ? 'Hai lasciato il segno.'
      : winRate >= 60 && pres >= 3 ? 'Con te si vince.'
        : pres ? 'Ogni partita ha una storia.' : 'La storia deve ancora iniziare.';
  const spotlight = goals >= assists && goals > 0
    ? { value: String(goals), label: goals === 1 ? 'GOL SEGNATO' : 'GOL SEGNATI', sentence: goals === 1 ? 'Una volta hai trovato la porta.' : `${goals} volte hai trovato la porta.` }
    : assists > 0
      ? { value: String(assists), label: assists === 1 ? 'ASSIST' : 'ASSIST', sentence: assists === 1 ? 'Un passaggio decisivo per i tuoi compagni.' : `${assists} passaggi decisivi per i tuoi compagni.` }
      : metas > 0
        ? { value: String(metas), label: metas === 1 ? 'META' : 'METE', sentence: `${metas} ${metas === 1 ? 'meta realizzata' : 'mete realizzate'} in stagione.` }
        : { value: String(pres), label: pres === 1 ? 'PARTITA GIOCATA' : 'PARTITE GIOCATE', sentence: pres ? `Sei sceso in campo ${pres} ${pres === 1 ? 'volta' : 'volte'}.` : 'Le prossime partite ti aspettano.' };
  return { headline, spotlight, winRate };
}
