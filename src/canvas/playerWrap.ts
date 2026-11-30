import { initials } from '../domain/format';
import type { WrapVoteInsights } from '../data/playerWrapVotes';
import type { PlayerWrap } from '../domain/playerWrap';
import { wrapStory } from '../domain/wrapStory';
import { wrapPalette, wrapTheme } from '../domain/wrapTheme';
import { fitText, newCanvas, roundRect, SHARE_FONT } from './share';

const ink = '#f8f5ed';
const plainTitle = (title: string) => title.replace(/^[^\p{L}\p{N}]+/u, '');

/** Poster verticale del Wrap: copertina, numero protagonista e palmarès essenziale. */
export function drawPlayerWrap(name: string, wrap: PlayerWrap, photo: HTMLImageElement | null, voteInsights?: WrapVoteInsights | null): HTMLCanvasElement {
  const featuredPair = wrap.pairs.friend ?? wrap.pairs.victim;
  const featuredPairLabel = wrap.pairs.friend ? 'Compagno d’oro' : 'Vittima preferita';
  const featuredVote = voteInsights?.favored ?? voteInsights?.penalized;
  const extras = Number(!!featuredPair) + Number(!!featuredVote);
  const W = 720, H = 1180 + (extras ? 60 + extras * 45 : 0);
  const { canvas, ctx } = newCanvas(W, H);
  const font = SHARE_FONT;
  const story = wrapStory(wrap);
  const palette = wrapPalette[wrapTheme(wrap.start)];
  const gold = palette.accent;
  const muted = palette.muted;
  const stats = wrap.stats;
  const gradient = ctx.createLinearGradient(0, 0, W, H);
  gradient.addColorStop(0, palette.background[0]);
  gradient.addColorStop(.52, palette.background[1]);
  gradient.addColorStop(1, palette.background[2]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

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
  ctx.strokeStyle = gold;
  ctx.lineWidth = 5;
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

  ctx.fillStyle = gold;
  ctx.font = font('900 18px');
  ctx.fillText('IL TUO PALMARÈS', 55, 948);
  const awards = wrap.awards.slice(0, 3);
  if (awards.length) {
    awards.forEach((award, index) => {
      const y = 970 + index * 50;
      ctx.fillStyle = 'rgba(255,255,255,.065)';
      roundRect(ctx, 55, y, 610, 44, 9);
      ctx.fill();
      ctx.fillStyle = award.shame ? '#fb8ea0' : ink;
      ctx.font = font('800 18px');
      ctx.fillText(fitText(ctx, plainTitle(award.title), 390), 70, y + 28);
      ctx.textAlign = 'right';
      ctx.fillStyle = award.shame ? '#fb8ea0' : gold;
      ctx.font = font('800 16px');
      ctx.fillText(fitText(ctx, award.value, 180), 648, y + 28);
      ctx.textAlign = 'left';
    });
    if (wrap.awards.length > 3) {
      ctx.fillStyle = muted;
      ctx.font = font('600 14px');
      ctx.fillText(`+ ${wrap.awards.length - 3} altri premi nel Wrap`, 55, 1127);
    }
  } else {
    ctx.fillStyle = muted;
    ctx.font = font('600 18px');
    ctx.fillText('Ogni stagione scrive una nuova storia.', 55, 1009);
  }
  if (extras) {
    ctx.fillStyle = gold;
    ctx.font = font('900 18px');
    ctx.fillText('LE TUE CONNESSIONI', 55, 1170);
    let y = 1207;
    ctx.font = font('700 16px');
    if (featuredPair) {
      ctx.fillStyle = ink;
      ctx.fillText(fitText(ctx, `${featuredPairLabel}: ${featuredPair.name}`, 430), 55, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = gold;
      ctx.fillText(`${Math.round(featuredPair.w / featuredPair.n * 100)}% vittorie`, 665, y);
      ctx.textAlign = 'left';
      y += 45;
    }
    if (featuredVote) {
      ctx.fillStyle = ink;
      ctx.fillText(fitText(ctx, `${voteInsights?.favored ? 'Più premiato' : 'Più penalizzato'}: ${featuredVote.name}`, 430), 55, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = gold;
      ctx.fillText(`${featuredVote.percent}% dei voti`, 665, y);
      ctx.textAlign = 'left';
    }
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = muted;
  ctx.font = font('600 14px');
  ctx.fillText('CalcioLercio  ·  Il tuo Wrap', W - 55, H - 22);
  return canvas;
}
