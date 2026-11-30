import { initials } from '../domain/format';
import type { WrapVoteInsights } from '../data/playerWrapVotes';
import { wrapVoteSummary, type PlayerWrap } from '../domain/playerWrap';
import { wrapStory } from '../domain/wrapStory';
import { wrapPalette, wrapTheme, type WrapTheme } from '../domain/wrapTheme';
import { fitText, newCanvas, roundRect, SHARE_FONT } from './share';

const ink = '#f8f5ed';
const plainTitle = (title: string) => title.replace(/^[^\p{L}\p{N}]+/u, '');

function seasonArtwork(ctx: CanvasRenderingContext2D, theme: WrapTheme, accent: string) {
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
  ctx.lineWidth = 2;
  if (theme === 'winter') {
    for (const [x, y, radius] of [[640, 185, 104], [45, 870, 70], [655, 1450, 76]] as const) {
      ctx.save(); ctx.translate(x, y); ctx.globalAlpha = .33;
      ctx.beginPath(); ctx.arc(0, 0, radius * .65, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const angle = i * Math.PI / 3;
        ctx.save(); ctx.rotate(angle);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(radius, 0);
        ctx.moveTo(radius * .7, 0); ctx.lineTo(radius * .55, -radius * .14);
        ctx.moveTo(radius * .7, 0); ctx.lineTo(radius * .55, radius * .14);
        ctx.stroke(); ctx.restore();
      }
      ctx.restore();
    }
  } else if (theme === 'spring') {
    for (const [x, y, radius] of [[640, 170, 80], [25, 940, 62], [660, 1450, 68]] as const) {
      ctx.save(); ctx.translate(x, y); ctx.globalAlpha = .32;
      for (let i = 0; i < 5; i++) {
        ctx.save(); ctx.rotate(i * Math.PI * 2 / 5);
        ctx.beginPath(); ctx.ellipse(0, -radius * .6, radius * .25, radius * .47, 0, 0, Math.PI * 2);
        ctx.stroke(); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, radius * .13, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  } else if (theme === 'summer') {
    ctx.save(); ctx.translate(690, 75);
    ctx.globalAlpha = .28;
    ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 82, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 24; i++) {
      const angle = i * Math.PI / 12;
      ctx.globalAlpha = i % 2 ? .11 : .2;
      ctx.beginPath(); ctx.moveTo(Math.cos(angle) * 140, Math.sin(angle) * 140);
      ctx.lineTo(Math.cos(angle) * 290, Math.sin(angle) * 290); ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = .24;
    for (const y of [1140, 1172, 1204, 1510, 1542]) {
      ctx.beginPath(); ctx.moveTo(-20, y);
      ctx.bezierCurveTo(150, y - 54, 220, y + 54, 390, y);
      ctx.bezierCurveTo(525, y - 42, 600, y + 42, 740, y);
      ctx.stroke();
    }
  } else {
    for (const [x, y, scale, angle] of [[625, 165, 1.8, -.4], [40, 555, 1.15, 2.5], [670, 1030, 1.5, 1.8], [45, 1410, 1.35, -.9], [575, 1540, .95, -2.2]] as const) {
      ctx.save();
      ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
      ctx.globalAlpha = .25;
      ctx.fillStyle = '#96694f';
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(28, -27, 66, -22, 94, 8);
      ctx.bezierCurveTo(64, 33, 26, 30, 0, 0);
      ctx.fill();
      ctx.globalAlpha = .48;
      ctx.strokeStyle = '#e0b37b';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(82, 8);
      ctx.moveTo(35, 3); ctx.lineTo(43, -17);
      ctx.moveTo(55, 5); ctx.lineTo(67, -11);
      ctx.moveTo(38, 4); ctx.lineTo(32, 23);
      ctx.moveTo(60, 6); ctx.lineTo(60, 22);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

/** Aloni olografici con i colori della stagione, sotto i testi. */
function holoGlow(ctx: CanvasRenderingContext2D, holo: readonly string[], W: number, H: number) {
  const spots: Array<[number, number, number]> = [[W * .85, H * .1, 420], [W * .1, H * .42, 380], [W * .9, H * .7, 360], [W * .2, H * .95, 400]];
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  spots.forEach(([x, y, r], i) => {
    const color = holo[i % holo.length]!;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, hexAlpha(color, .3));
    glow.addColorStop(1, hexAlpha(color, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  });
  ctx.restore();
}

/** Anello arcobaleno attorno alla foto; null dove il browser non ha i gradienti conici. */
function holoRing(ctx: CanvasRenderingContext2D, holo: readonly string[], cx: number, cy: number): CanvasGradient | null {
  if (typeof ctx.createConicGradient !== 'function') return null;
  const ring = ctx.createConicGradient(0, cx, cy);
  holo.forEach((color, i) => ring.addColorStop(i / holo.length, color));
  ring.addColorStop(1, holo[0]!);
  return ring;
}

function hexAlpha(hex: string, alpha: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${alpha})`;
}

/** Poster verticale del Wrap: copertina, numero protagonista e palmarès essenziale. */
export function drawPlayerWrap(name: string, wrap: PlayerWrap, photo: HTMLImageElement | null, voteInsights?: WrapVoteInsights | null): HTMLCanvasElement {
  const W = 720, H = 1660;
  const { canvas, ctx } = newCanvas(W, H);
  const font = SHARE_FONT;
  const story = wrapStory(wrap);
  const theme = wrapTheme(wrap.start);
  const palette = wrapPalette[theme];
  const gold = palette.accent;
  const muted = palette.muted;
  const stats = wrap.stats;
  const gradient = ctx.createLinearGradient(0, 0, W, H);
  gradient.addColorStop(0, palette.background[0]);
  gradient.addColorStop(.52, palette.background[1]);
  gradient.addColorStop(1, palette.background[2]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);
  seasonArtwork(ctx, theme, gold);
  holoGlow(ctx, palette.holo, W, H);

  // Linee da campo e cerchi concentrici: profondità senza coprire il testo.
  ctx.save();
  ctx.strokeStyle = gold;
  ctx.globalAlpha = .16;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(550, 290, 205, 0, Math.PI * 2);
  ctx.arc(550, 290, 245, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,255,255,.06)';
  ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.beginPath();
  ctx.moveTo(36, 650);
  ctx.lineTo(W - 36, 650);
  ctx.moveTo(36, 900);
  ctx.lineTo(W - 36, 900);
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.fillStyle = gold;
  ctx.font = font('900 22px');
  ctx.fillText('CALCIO LERCIO', 55, 85);
  ctx.fillStyle = muted;
  ctx.font = font('700 17px');
  ctx.fillText('WRAP DI STAGIONE', 55, 112);
  ctx.textAlign = 'right';
  ctx.fillStyle = gold;
  ctx.font = font('800 18px');
  ctx.fillText(fitText(ctx, wrap.season.toUpperCase(), 250), W - 55, 87);

  const cx = 540, cy = 304, radius = 148;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  const photoBg = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  photoBg.addColorStop(0, palette.photo[0]);
  photoBg.addColorStop(1, palette.photo[1]);
  ctx.fillStyle = photoBg;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  if (photo) {
    const side = Math.min(photo.naturalWidth, photo.naturalHeight);
    ctx.drawImage(photo, (photo.naturalWidth - side) / 2, (photo.naturalHeight - side) / 2,
      side, side, cx - radius, cy - radius, radius * 2, radius * 2);
  } else {
    ctx.fillStyle = ink;
    ctx.font = font('900 95px');
    ctx.textAlign = 'center';
    ctx.fillText(initials(name), cx, cy + 32);
  }
  ctx.restore();
  ctx.strokeStyle = holoRing(ctx, palette.holo, cx, cy) ?? gold;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 3, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = gold;
  ctx.font = font('900 16px');
  ctx.fillText('LA STAGIONE DI', 55, 190);
  const words = name.trim().split(/\s+/);
  const split = Math.max(1, Math.ceil(words.length / 2));
  const lines = words.length > 1 ? [words.slice(0, split).join(' '), words.slice(split).join(' ')] : [name];
  ctx.fillStyle = ink;
  ctx.font = font('900 47px');
  lines.forEach((line, i) => ctx.fillText(fitText(ctx, line, 320), 55, 250 + i * 58));
  ctx.fillStyle = gold;
  ctx.globalAlpha = .22;
  ctx.font = font('900 115px');
  ctx.fillText(String(stats?.pres ?? 0).padStart(2, '0'), 50, 446);
  ctx.globalAlpha = 1;

  ctx.fillStyle = ink;
  ctx.font = font('900 42px');
  ctx.fillText(fitText(ctx, story.headline, W - 110), 55, 530);
  ctx.fillStyle = muted;
  ctx.font = font('600 18px');
  ctx.fillText('LA TUA STAGIONE, IN UNA SOLA IMMAGINE.', 55, 564);

  // Un numero protagonista, poi una striscia breve di dati.
  ctx.fillStyle = gold;
  ctx.font = font('900 126px');
  ctx.fillText(story.spotlight.value, 55, 782);
  ctx.font = font('800 20px');
  ctx.fillText(story.spotlight.label, 260, 735);
  ctx.fillStyle = muted;
  ctx.font = font('600 17px');
  ctx.fillText(fitText(ctx, story.spotlight.sentence, 400), 260, 765);
  const metrics: Array<[string, string]> = [
    ['PRESENZE', String(stats?.pres ?? 0)],
    ['VITTORIE', String(stats?.w ?? 0)],
    ['ASSIST', String(stats?.assist ?? 0)],
    ['MEDIA VOTO', stats?.voteAvg == null ? '—' : stats.voteAvg.toFixed(2).replace('.', ',')],
  ];
  metrics.forEach(([label, value], index) => {
    const x = 55 + index * 158;
    ctx.fillStyle = ink;
    ctx.font = font('900 30px');
    ctx.fillText(value, x, 842);
    ctx.fillStyle = muted;
    ctx.font = font('700 12px');
    ctx.fillText(label, x, 866);
  });

  const section = (label: string, y: number) => {
    ctx.fillStyle = gold;
    ctx.font = font('900 18px');
    ctx.fillText(label, 55, y);
    ctx.globalAlpha = .38;
    ctx.fillRect(55, y + 11, 610, 1);
    ctx.globalAlpha = 1;
  };
  const card = (x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = 'rgba(255,255,255,.055)';
    roundRect(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = gold;
    ctx.globalAlpha = .23;
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
  section('PAGELLE UFFICIALI E VOTI ESPRESSI', 925);
  const votes = wrapVoteSummary(stats);
  const voteMetrics = [
    { label: 'PAGELLE', value: String(votes.count) },
    { label: 'ULTIMO UFFICIALE', value: votes.latest?.v.toFixed(1).replace('.', ',') ?? '—' },
    { label: 'MEDIA', value: votes.average?.toFixed(2).replace('.', ',') ?? '—' },
    { label: 'MIGLIORE', value: votes.best?.toFixed(1).replace('.', ',') ?? '—' },
  ];
  card(55, 946, 610, 55);
  voteMetrics.forEach(({ label, value }, index) => {
    const x = 72 + index * 149;
    ctx.fillStyle = muted;
    ctx.font = font('700 13px');
    ctx.fillText(label, x, 969);
    ctx.fillStyle = ink;
    ctx.font = font('900 22px');
    ctx.fillText(value, x, 992);
  });
  const biases = [
    voteInsights?.favored ? { label: 'PIÙ PREMIATO DA TE', value: voteInsights.favored } : null,
    voteInsights?.penalized ? { label: 'PIÙ PENALIZZATO DA TE', value: voteInsights.penalized } : null,
  ].filter((item): item is { label: string; value: NonNullable<WrapVoteInsights['favored']> } => item !== null);
  if (biases.length) biases.forEach(({ label, value }, index) => {
    const y = 1012 + index * 57;
    card(55, y, 610, 50);
    ctx.fillStyle = muted;
    ctx.font = font('700 12px');
    ctx.fillText(label, 70, y + 17);
    ctx.fillStyle = ink;
    ctx.font = font('800 18px');
    ctx.fillText(fitText(ctx, value.name, 365), 70, y + 40);
    ctx.textAlign = 'right';
    ctx.fillStyle = gold;
    ctx.fillText(`${value.percent}% · ${value.votes} voti`, 648, y + 38);
    ctx.textAlign = 'left';
  });
  else {
    ctx.fillStyle = muted;
    ctx.font = font('600 16px');
    ctx.fillText(votes.count ? 'Nessuna preferenza di voto calcolabile.' : 'Nessun voto ufficiale disponibile per questa stagione.', 55, 1045);
  }

  section('LE TUE COPPIE', 1160);
  const pairs = [
    { label: 'COMPAGNO D’ORO', pair: wrap.pairs.friend, result: 'w' as const, unit: 'vittorie' },
    { label: 'COMPAGNO MALEDETTO', pair: wrap.pairs.cursed, result: 'l' as const, unit: 'sconfitte' },
    { label: 'BESTIA NERA', pair: wrap.pairs.nemesis, result: 'l' as const, unit: 'sconfitte' },
    { label: 'VITTIMA PREFERITA', pair: wrap.pairs.victim, result: 'w' as const, unit: 'vittorie' },
  ].filter((item) => item.pair);
  if (pairs.length) pairs.forEach(({ label, pair, result, unit }, index) => {
    if (!pair) return;
    const x = 55 + index % 2 * 309, y = 1180 + Math.floor(index / 2) * 88;
    card(x, y, 300, 78);
    ctx.fillStyle = muted;
    ctx.font = font('700 11px');
    ctx.fillText(label, x + 14, y + 20);
    ctx.fillStyle = ink;
    ctx.font = font('800 19px');
    ctx.fillText(fitText(ctx, pair.name, 270), x + 14, y + 46);
    ctx.fillStyle = gold;
    ctx.font = font('700 12px');
    ctx.fillText(`${Math.round(pair[result] / pair.n * 100)}% ${unit} · ${pair.n} partite`, x + 14, y + 65);
  });
  else {
    ctx.fillStyle = muted;
    ctx.font = font('600 16px');
    ctx.fillText('Le coppie richiedono almeno 3 partite insieme.', 55, 1217);
  }

  section('IL TUO PALMARÈS', 1390);
  const awards = wrap.awards.slice(0, 3);
  if (awards.length) awards.forEach((award, index) => {
    const y = 1410 + index * 53;
    card(55, y, 610, 45);
    ctx.fillStyle = award.shame ? '#fb8ea0' : ink;
    ctx.font = font('800 18px');
    ctx.fillText(fitText(ctx, plainTitle(award.title), 390), 70, y + 29);
    ctx.textAlign = 'right';
    ctx.fillStyle = award.shame ? '#fb8ea0' : gold;
    ctx.font = font('800 16px');
    ctx.fillText(fitText(ctx, award.value, 180), 648, y + 29);
    ctx.textAlign = 'left';
  });
  else {
    ctx.fillStyle = muted;
    ctx.font = font('600 18px');
    ctx.fillText('Ogni stagione scrive una nuova storia.', 55, 1450);
  }
  if (wrap.awards.length > 3) {
    ctx.fillStyle = muted;
    ctx.font = font('600 14px');
    ctx.fillText(`+ ${wrap.awards.length - 3} altri premi nel Wrap`, 55, 1585);
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = muted;
  ctx.font = font('600 14px');
  ctx.fillText('CalcioLercio  ·  Il tuo Wrap', W - 55, H - 22);
  return canvas;
}
