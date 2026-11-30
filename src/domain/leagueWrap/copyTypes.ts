/**
 * Testi del LEGA WRAPPED: almeno 5 varianti per ogni premio, massimo 20 parole ciascuna.
 * - `string[]`: varianti valide sempre.
 * - `{ W, L, D }`: premi legati a una singola partita, scelti con l'esito reale di quella partita.
 * - `{ pos, even, neg }`: premi generali, scelti con il bilancio stagionale del vincitore
 *   (vittorie > sconfitte, uguali, vittorie < sconfitte).
 * Solo i testi dell'introduzione usano segnaposto tra graffe (es. {gol}); tutti gli altri sono statici.
 */
export type CopySet =
  | string[]
  | { W: string[]; L: string[]; D: string[] }
  | { pos: string[]; even: string[]; neg: string[] };

export type CopyCatalog = Record<string, CopySet>;
