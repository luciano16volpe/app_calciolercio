/** Le 11 statistiche, sempre in questo ordine (valori 0–10). */
export const STATS = [
  'stamina', 'forza', 'dribling', 'velocità', 'tiro', 'passaggio',
  'attacco', 'difesa', 'tecnica', 'porta', 'intelligenza',
] as const;

export type Role = 'ATT' | 'MED' | 'DIF' | 'POR';

export interface Player {
  id: string;
  name: string;
  roles?: string[];
  stats: number[];
}

/** Un giocatore in una squadra salvata: la vecchia app a volte salvava solo il nome (stringa). */
export type TeamEntry = string | { id?: string | null; name?: string };

export interface Match {
  id: string;
  bettingEnabled?: boolean;
  date?: string;
  scoreA?: number | string | null;
  scoreB?: number | string | null;
  teamA?: TeamEntry[];
  teamB?: TeamEntry[];
  goalkeeperIds?: string[];
  statsConfirmed?: boolean;
  [extra: string]: unknown;
}

/** Una pagella (una riga per giocatore e partita). I numeri possono arrivare come testo. */
export interface Rating {
  /** Text exists on the server, even when its content has not been requested yet. */
  hasText?: boolean;
  matchId: string;
  player?: string;
  playerId?: string | null;
  /** Voto valido per le medie: pagella storica o media finale dei votanti. */
  rating?: number | string | null;
  /** Voto editoriale goliardico, tenuto fuori dalle statistiche. */
  editorRating?: number | string | null;
    communityTitle?: string | null;
    communityDescription?: string | null;
  goals?: number | string | null;
  assist?: number | string | null;
  autogol?: number | string | null;
  rigoriSbagliati?: number | string | null;
  meta?: number | string | null;
  [extra: string]: unknown;
}

/** Tutto ciò che serve ai calcoli: rosa, partite, pagelle. */
export interface Dataset {
  players: Player[];
  matches: Match[];
  ratings: Rating[];
}
/** Icona di ogni statistica, nello stesso ordine di STATS. */
export const ICONS = ["🏃","💪","⚡","💨","🎯","🔀","⚔️","🛡️","🎨","🧤","🧠"] as const;

/** Nome esteso dei ruoli. */
export const ROLE_LABELS: Record<Role, string> = {"ATT":"Attacco","MED":"Centrocampo","DIF":"Difesa","POR":"Portiere"};
