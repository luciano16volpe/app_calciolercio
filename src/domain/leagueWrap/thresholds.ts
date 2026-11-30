/** Soglie del LEGA WRAPPED in un solo posto: non abbassarle per riempire il riepilogo. */
export const WRAP_THRESHOLDS = {
  /** Premi su medie, percentuali e confronti: presenze pertinenti minime. */
  minApps: 5,
  /** Premi su medie voto: voti validi minimi. */
  minVotes: 5,
  /** Podi della media voto: quota minima di partite giocabili con voto, se note. */
  minVoteShareForPodium: 0.3,
  /** Variabilità (deviazione standard, alternanze). */
  minVotesVariability: 5,
  /** Trend tra metà stagione e regressione. */
  minVotesTrend: 6,
  /** Differenze tra partite consecutive. */
  minVotesConsecutive: 2,
  /** Serie consecutive. */
  minStreak: 2,
  /** Coppie e rivalità percentuali. */
  minPairMatches: 5,
  /** Confronto tra media nelle vittorie e nelle sconfitte: voti minimi per gruppo. */
  minVotesPerOutcome: 3,
  /** Media voto nelle vittorie o nelle sconfitte (Profeta, Gladiatore): voti minimi. */
  minVotesInOutcome: 5,
  /** Presenze minime nelle sconfitte per il Bomber Senza Gloria. */
  minAppsInDefeat: 5,
  /** Variazione minima tra le due metà. */
  minHalfDelta: 0.5,
  /** Salto minimo tra due partite consecutive. */
  minJump: 1,
  /** Pendenza minima della regressione (punti per presenza). */
  minSlope: 0.1,
  /** Presenza occasionale: Turista fino al 20%, Part-Time fino al 40% delle partite giocabili. */
  touristShare: 0.2,
  partTimeShare: 0.4,
  /** Cammei: da 1 a 4 presenze. */
  cameoMaxApps: 4,
  /** Versione del catalogo (entra nella scelta stabile delle descrizioni). */
  catalogVersion: 1,
} as const;
