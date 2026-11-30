// Immagine del riepilogo di una partita: risultato, momenti chiave, pagelle di ogni giocatore con gol e assist.
import { formatDate } from '../domain/format';
import { matchHighlights, type MatchHighlights } from '../domain/matches';
import { normalizeTeam, playerKey } from '../domain/stats';
import type { Dataset, Match } from '../domain/types';
import { drawShareHeader, drawTeamBlock, fitText, newShareCanvas, roundRect, SHARE_C, SHARE_FONT } from './share';

export interface SummaryRow {
  name: string;
  fixedGoalkeeper?: boolean;
  goalkeeperRole?: boolean;
  /** voto (1–10) o niente se non votato */
  v: number | null;
  /** giudizio dell'editore, separato dalla media dei votanti */
  editorV?: number | null;
  g: number;
  a: number;
  ag: number;
  mt: number;
  rs: number;
  tit: string;
  communityTitle: string;
}

export interface SummaryInput {
  date: unknown;
  notes: string;
  scoreA: unknown;
  scoreB: unknown;
  h: MatchHighlights;
  tA: SummaryRow[];
  tB: SummaryRow[];
  /** chi ha scritto le pagelle (firma in fondo); vuoto = nessuna firma */
  editor: string;
}

/** Le righe delle pagelle per squadra (migliori voti per primi) e i momenti chiave, pronti da disegnare. */
export function summaryInput(data: Dataset, m: Match, editor?: string): SummaryInput {
  const ratings = data.ratings.filter((r) => r.matchId === m.id);
  const rowsFor = (team: Match['teamA']): SummaryRow[] =>
    normalizeTeam(team)
      .map((pl) => {
        const k = playerKey(data.players, pl.id, pl.name).key;
        const r = ratings.find((x) => playerKey(data.players, x.playerId, x.player).key === k);
        const v = r ? parseFloat(r.rating as string) : NaN;
        const editorV = r ? parseFloat(r.editorRating as string) : NaN;
        return {
          name: playerKey(data.players, pl.id, pl.name).name,
          fixedGoalkeeper: m.goalkeeperIds?.includes(pl.id ?? '') ?? false,
          goalkeeperRole: data.players.some((player) => player.id === pl.id && player.roles?.includes('POR')),
          v: !isNaN(v) && v >= 1 ? v : null,
          editorV: !isNaN(editorV) && editorV >= 1 ? editorV : null,
          g: r ? parseInt(r.goals as string) || 0 : 0,
          a: r ? parseInt(r.assist as string) || 0 : 0,
          ag: r ? parseInt(r.autogol as string) || 0 : 0,
          mt: r ? parseInt(r.meta as string) || 0 : 0,
          rs: r ? parseInt(r.rigoriSbagliati as string) || 0 : 0,
          tit: r && r.titolo ? String(r.titolo).trim() : '',
          communityTitle: r && r.communityTitle ? String(r.communityTitle).trim() : '',
        };
      })
      .sort((x, y) => (y.v ?? -1) - (x.v ?? -1) || x.name.localeCompare(y.name)); // miglior voto per primo
  return {
    date: m.date,
    notes: String(m.notes || '').trim(),
    scoreA: m.scoreA,
    scoreB: m.scoreB,
    h: matchHighlights(data, m),
    tA: rowsFor(m.teamA),
    tB: rowsFor(m.teamB),
    editor: editor?.trim() || '',
  };
}

export function drawSummary(s: SummaryInput, pitch?: HTMLImageElement): HTMLCanvasElement {
  const C = SHARE_C;
  const { h, tA, tB, notes } = s;
  // misure
  const W = 900, padX = 50, colGap = 40, colW = (W - 2 * padX - colGap) / 2;
  const sbY = notes ? 130 : 110, sbH = 128; // tabellone
  const hlY = sbY + sbH + 18, hlH = 84; // riquadri dei momenti chiave
  const pitchW = W - 2 * padX;
  const pitchH = pitch ? Math.round(pitchW * pitch.naturalHeight / pitch.naturalWidth) : 0;
  const pitchY = hlY + hlH + 44;
  const tbY = pitch ? pitchY + pitchH + 22 : hlY + hlH + 22, tbH = 58; // riquadri delle squadre
  const anyTit = [...tA, ...tB].some((p) => p.tit || p.communityTitle);
  const bothTitles = [...tA, ...tB].some((p) => p.tit && p.communityTitle);
  const anyKeeper = [...tA, ...tB].some((p) => p.fixedGoalkeeper || p.goalkeeperRole);
  const rowH = (anyTit ? 86 : 64) + (bothTitles ? 20 : 0) + (anyKeeper ? 18 : 0), rowsY = tbY + tbH + 10;
  const bodyRows = Math.max(tA.length, tB.length);
  const H = rowsY + bodyRows * rowH + 56;
  const { canvas, ctx } = newShareCanvas(W, H);
  drawShareHeader(ctx, W, 'Partita del ' + formatDate(s.date));
  if (notes) {
    ctx.fillStyle = C.SUB;
    ctx.font = SHARE_FONT('italic 500 17px');
    ctx.fillText(fitText(ctx, notes, W - 2 * padX), W / 2, 112);
  }

  // ── tabellone ──
  ctx.fillStyle = C.CARD;
  roundRect(ctx, padX, sbY, W - 2 * padX, sbH, 16);
  ctx.fill();
  const hasScore = s.scoreA !== '' && s.scoreA != null && s.scoreB !== '' && s.scoreB != null;
  const a = parseInt(s.scoreA as string), b = parseInt(s.scoreB as string);
  ctx.font = SHARE_FONT('800 26px');
  ctx.textAlign = 'left';
  ctx.fillStyle = C.BLUE;
  ctx.fillText('🔵 Blu', padX + 28, sbY + 56);
  ctx.textAlign = 'right';
  ctx.fillStyle = C.WHITE;
  ctx.fillText('Bianchi ⚪', W - padX - 28, sbY + 56);
  ctx.font = SHARE_FONT('600 15px');
  ctx.fillStyle = C.SUB;
  ctx.textAlign = 'left';
  ctx.fillText('Media voto ' + (h.avgA != null ? h.avgA.toFixed(1) : '—'), padX + 28, sbY + 82);
  ctx.textAlign = 'right';
  ctx.fillText('Media voto ' + (h.avgB != null ? h.avgB.toFixed(1) : '—'), W - padX - 28, sbY + 82);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.TXT;
  ctx.font = SHARE_FONT('800 64px');
  ctx.fillText(hasScore ? `${a} – ${b}` : '– : –', W / 2, sbY + 78);
  let win = 'Risultato non inserito', winCol = C.SUB;
  if (hasScore) {
    if (a > b) {
      win = '🏆 Vince Blu';
      winCol = C.BLUE;
    } else if (b > a) {
      win = '🏆 Vince Bianchi';
      winCol = C.WHITE;
    } else {
      win = '🤝 Pareggio';
      winCol = C.SUB;
    }
  }
  ctx.font = SHARE_FONT('800 18px');
  ctx.fillStyle = winCol;
  ctx.fillText(win, W / 2, sbY + 112);

  // ── momenti chiave ──
  const worstOk = !!h.worst && !(h.mvp && h.worst.name === h.mvp.name);
  const tiles: Array<[string, string | null, string, string]> = [
    ['⭐ MVP', h.mvp ? h.mvp.name : null, h.mvp ? 'voto ' + h.mvp.v.toFixed(1) : '', '#3aad5e'],
    ['⚽ Capocannoniere', h.topScorer ? h.topScorer.name : null, h.topScorer ? h.topScorer.g + ' gol' : '', '#3aad5e'],
    ['🅰️ Assistman', h.topAssist ? h.topAssist.name : null, h.topAssist ? h.topAssist.a + ' assist' : '', '#3aad5e'],
    ['🥴 Peggiore', worstOk && h.worst ? h.worst.name : null, worstOk && h.worst ? 'voto ' + h.worst.v.toFixed(1) : '', '#e05c5c'],
  ];
  const tGap = 12, tW = (W - 2 * padX - 3 * tGap) / 4;
  tiles.forEach(([lbl, name, val, col], i) => {
    const x = padX + i * (tW + tGap);
    ctx.fillStyle = C.CARD;
    roundRect(ctx, x, hlY, tW, hlH, 12);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = C.SUB;
    ctx.font = SHARE_FONT('600 14px');
    ctx.fillText(fitText(ctx, lbl, tW - 24), x + 12, hlY + 24);
    ctx.fillStyle = name ? C.TXT : C.SUB;
    ctx.font = SHARE_FONT('800 19px');
    ctx.fillText(fitText(ctx, name || '—', tW - 24), x + 12, hlY + 50);
    if (val) {
      ctx.fillStyle = col;
      ctx.font = SHARE_FONT('700 15px');
      ctx.fillText(val, x + 12, hlY + 72);
    }
  });

  if (pitch) {
    ctx.fillStyle = C.SUB;
    ctx.textAlign = 'left';
    ctx.font = SHARE_FONT('800 16px');
    ctx.fillText('FORMAZIONI IN CAMPO', padX, pitchY - 15);
    ctx.save();
    roundRect(ctx, padX, pitchY, pitchW, pitchH, 14);
    ctx.clip();
    ctx.drawImage(pitch, padX, pitchY, pitchW, pitchH);
    ctx.restore();
  }

  // ── pagelle delle squadre ──
  const xA = padX, xB = padX + colW + colGap;
  const cntPlayed = (t: SummaryRow[]) => t.filter((p) => p.v != null).length;
  drawTeamBlock(ctx, xA, tbY, colW, tbH, true, hasScore ? `${a} gol · ${cntPlayed(tA)} votati` : `${cntPlayed(tA)} votati`);
  drawTeamBlock(ctx, xB, tbY, colW, tbH, false, hasScore ? `${b} gol · ${cntPlayed(tB)} votati` : `${cntPlayed(tB)} votati`);
  const voteLabel = (v: number) => Number.isInteger(v) ? String(v) : v.toFixed(1);
  const drawRows = (x: number, team: SummaryRow[]) => {
    let y = rowsY;
    team.forEach((p) => {
      ctx.fillStyle = C.CARD;
      roundRect(ctx, x, y, colW, rowH - 8, 10);
      ctx.fill();
      const isMvp = h.mvp && p.name === h.mvp.name;
      ctx.textAlign = 'left';
      ctx.fillStyle = C.TXT;
      ctx.font = SHARE_FONT('700 20px');
      ctx.fillText(fitText(ctx, (isMvp ? '⭐ ' : '') + p.name, colW - 150), x + 16, y + 25);
      const keeperLabel = p.fixedGoalkeeper ? 'PORTIERE FISSO' : p.goalkeeperRole ? 'PORTIERE DI RUOLO' : '';
      if (keeperLabel) {
        ctx.fillStyle = '#b494e3';
        ctx.font = SHARE_FONT('700 13px');
        ctx.fillText(keeperLabel, x + 16, y + 44);
      }
      if (p.tit) {
        ctx.fillStyle = '#f2c94c';
        ctx.font = SHARE_FONT('italic 700 16px');
        ctx.fillText(fitText(ctx, '«' + p.tit + '»', colW - 150), x + 16, y + (keeperLabel ? 65 : 48));
      }
      if (p.communityTitle) {
        ctx.fillStyle = '#75b9ee';
        ctx.font = SHARE_FONT('700 15px');
        ctx.fillText(fitText(ctx, 'Votanti · «' + p.communityTitle + '»', colW - 150), x + 16,
          y + (keeperLabel ? 65 : 48) + (p.tit ? 19 : 0));
      }
      const chips = [p.g ? `⚽ ${p.g}` : '', p.a ? `🅰️ ${p.a}` : '', p.ag ? `🙃 ${p.ag}` : '', p.rs ? `❌ ${p.rs}` : '', p.mt ? `🚀 ${p.mt}` : '']
        .filter(Boolean)
        .join('   ');
      if (chips) {
        ctx.fillStyle = C.SUB;
        ctx.font = SHARE_FONT('600 15px');
        ctx.fillText(fitText(ctx, chips, colW - 150), x + 16, y + (anyTit ? (keeperLabel ? 86 : 70) + (p.tit && p.communityTitle ? 20 : 0) : (keeperLabel ? 64 : 46)));
      }
      ctx.textAlign = 'right';
      ctx.font = SHARE_FONT('800 15px');
      if (p.v != null) {
        ctx.fillStyle = '#2374c9';
        ctx.fillText(`VOTANTI ${voteLabel(p.v)}`, x + colW - 12, y + 25);
      }
      if (p.editorV != null) {
        ctx.fillStyle = '#a44db8';
        ctx.fillText(`EDITORE ${voteLabel(p.editorV)}`, x + colW - 12, y + 47);
      }
      if (p.v == null && p.editorV == null) {
        ctx.fillStyle = C.SUB;
        ctx.fillText('—', x + colW - 16, y + 35);
      }
      y += rowH;
    });
  };
  drawRows(xA, tA);
  drawRows(xB, tB);

  // piè di pagina
  ctx.textAlign = 'center';
  ctx.fillStyle = C.SUB;
  ctx.font = SHARE_FONT('italic 500 14px');
  if (s.editor) ctx.fillText(`✒️ pagelle a cura della Redazione ${s.editor}`, W / 2, H - 22);
  return canvas;
}
