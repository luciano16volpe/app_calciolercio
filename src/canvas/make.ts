// Dai dati dell'app alle immagini da condividere: prepara i numeri e chiama il disegno giusto.
import { photoUrl, type LeagueData } from '../data/queries';
import type { Combo } from '../domain/balancing';
import { balanceScores } from '../domain/balancing';
import { primaryRole, teamPlayers } from '../domain/gioca';
import { pitchSvg, type PitchPlayer } from '../domain/pitch';
import { formatDate, whenWhere } from '../domain/format';
import { normalizeTeam } from '../domain/stats';
import { profileSeasonData } from '../domain/profile';
import type { Dataset, Match, Player } from '../domain/types';
import { compareInput, drawCompare } from './confronto';
import { drawFutCard, futCardModel } from './figurina';
import { drawFormations, type FormationPlayer } from './formazioni';
import { drawSheet, sheetInput, type SheetMatch } from './foglio';
import { embeddedPhoto, loadImage } from './images';
import { drawSummary, summaryInput } from './riepilogo';

const ROLE_ORDER: Record<string, number> = { POR: 0, DIF: 1, MED: 2, ATT: 3 };

/** Formazioni della proposta mostrata in Gioca. `now` = data di oggi (per il titolo). */
export function combosFormations(ld: LeagueData, scores: number[], c: Combo, now = new Date(), goalkeeperIndices: number[] = []): HTMLCanvasElement {
  const players = ld.dataset.players;
  const side = (team: number[]): FormationPlayer[] => teamPlayers(players, scores, team, goalkeeperIndices)
    .map((p) => ({ name: p.name, score: p.score, role: p.fixedGoalkeeper || p.roles.includes('POR') ? 'POR' : p.dispRole, fixedGoalkeeper: p.fixedGoalkeeper }))
    .sort((a, b) => Number(!!b.fixedGoalkeeper) - Number(!!a.fixedGoalkeeper) || ROLE_ORDER[a.role]! - ROLE_ORDER[b.role]! || a.name.localeCompare(b.name, 'it'));
  const dstr = String(now.getDate()).padStart(2, '0') + '/' + String(now.getMonth() + 1).padStart(2, '0') + '/' + now.getFullYear();
  return drawFormations({
    tA: side(c.tA), tB: side(c.tB), sA: c.sA, sB: c.sB,
    modA: c.modA ? c.modA.notation : '', modB: c.modB ? c.modB.notation : '',
    diff: c.diff, subtitle: 'Formazioni del ' + dstr,
  });
}

/** Formazioni di una partita salvata (i valori sono quelli di oggi dei giocatori ancora in rosa). */
export async function matchFormations(ld: LeagueData, m: Match): Promise<HTMLCanvasElement> {
  const players = ld.dataset.players;
  const scores = balanceScores(ld.dataset, ld.weights, true);
  const rosterIdx = (pl: { id: string | null; name: string }) => {
    const byId = pl.id ? players.findIndex((p) => p.id === pl.id) : -1;
    return byId >= 0 ? byId : players.findIndex((p) => p.name === pl.name);
  };
  const build = (team: Match['teamA']): FormationPlayer[] =>
    normalizeTeam(team)
      .map((pl) => {
        const i = rosterIdx(pl);
        const p = i >= 0 ? (players[i] as Player) : null;
        const fixedGoalkeeper = m.goalkeeperIds?.includes(pl.id ?? '') ?? false;
        return { name: p ? p.name : pl.name, score: p ? (scores[i] as number) : null,
          role: fixedGoalkeeper || p?.roles?.includes('POR') ? 'POR' : p ? primaryRole(p) : 'MED', fixedGoalkeeper };
      })
      .sort((a, b) => Number(!!b.fixedGoalkeeper) - Number(!!a.fixedGoalkeeper) || ROLE_ORDER[a.role]! - ROLE_ORDER[b.role]! || a.name.localeCompare(b.name, 'it'));
  const tA = build(m.teamA), tB = build(m.teamB);
  const avg = (t: FormationPlayer[]) => {
    const v = t.filter((p) => p.score != null);
    return v.length ? v.reduce((s, p) => s + (p.score as number), 0) / v.length : null;
  };
  const sA = avg(tA), sB = avg(tB);
  const pitch = await matchPitch(ld, m);
  return drawFormations({ tA, tB, sA, sB, modA: '', modB: '', diff: sA != null && sB != null ? Math.abs(sA - sB) : null, subtitle: ['Formazioni del ' + formatDate(m.date), whenWhere(m)].filter(Boolean).join(' · ') }, pitch);
}

/** Prepara il campo della partita con le foto principali dei giocatori. */
async function matchPitch(ld: LeagueData, m: Match): Promise<HTMLImageElement> {
  const players = ld.dataset.players;
  const entries = [...normalizeTeam(m.teamA), ...normalizeTeam(m.teamB)];
  const photos = new Map(await Promise.all(entries.map(async (entry) => {
    const player = players.find((p) => p.id === entry.id) ?? players.find((p) => p.name === entry.name);
    return [player?.id ?? '', await embeddedPhoto(photoUrl(ld.photos[player?.id ?? '']))] as const;
  })));
  const side = (team: Match['teamA']): PitchPlayer[] => normalizeTeam(team).map((entry) => {
    const player = players.find((p) => p.id === entry.id) ?? players.find((p) => p.name === entry.name);
    return { name: player?.name ?? entry.name, photo: photos.get(player?.id ?? '') ?? null,
      roles: player?.roles ?? [], dispRole: primaryRole(player ?? {}),
      fixedGoalkeeper: m.goalkeeperIds?.includes(entry.id ?? '') ?? false };
  });
  const svg = pitchSvg(side(m.teamA), side(m.teamB));
  const [, , width, height] = svg.viewBox.split(' ').map(Number);
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${svg.viewBox}">${svg.inner}</svg>`;
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => image.naturalWidth ? resolve(image) : reject(new Error('Campo non disponibile'));
    image.onerror = () => reject(new Error('Impossibile preparare il campo'));
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  });
}

/** Disegna nel riepilogo il campo con le squadre effettive e le foto principali incorporate. */
export async function matchSummary(ld: LeagueData, m: Match): Promise<HTMLCanvasElement> {
  const pitch = await matchPitch(ld, m);
  return drawSummary(summaryInput(ld.dataset, m, ld.editors?.[m.id]), pitch);
}

export const matchSheet = (ld: LeagueData, m: SheetMatch): HTMLCanvasElement => drawSheet(sheetInput(ld.dataset, m));

/** Foglio della proposta mostrata in Gioca (senza dover creare prima la partita). La data è quella di oggi. */
export function comboSheet(ld: LeagueData, c: Combo, now = new Date()): { canvas: HTMLCanvasElement; date: string } {
  const players = ld.dataset.players;
  const date = now.toISOString().substring(0, 10);
  const ent = (i: number) => ({ id: (players[i] as Player).id, name: (players[i] as Player).name });
  const m = { date, notes: '', teamA: c.tA.map(ent), teamB: c.tB.map(ent) };
  return { canvas: matchSheet(ld, m), date };
}

export async function figurinaCanvas(ld: LeagueData, p: Player, statsDataset?: Dataset): Promise<HTMLCanvasElement> {
  const photo = await loadImage(photoUrl(ld.photos[p.id]));
  return drawFutCard(futCardModel(ld.dataset, ld.weights, ld.albo, p, undefined, statsDataset ?? profileSeasonData(ld.dataset, p.id, p.name).dataset), photo);
}

export async function compareCanvas(ld: LeagueData, pa: Player, pb: Player, scope: string): Promise<HTMLCanvasElement> {
  const [a, b] = await Promise.all([loadImage(photoUrl(ld.photos[pa.id])), loadImage(photoUrl(ld.photos[pb.id]))]);
  return drawCompare(compareInput(ld.dataset, ld.weights, ld.albo, pa, pb, scope), [a, b]);
}
