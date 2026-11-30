import type { FormationOption } from '../data/formationPolls';
import { photoUrl, type LeagueData } from '../data/queries';
import { formatDate } from '../domain/format';
import { primaryRole } from '../domain/gioca';
import { pitchSvg, type PitchPlayer } from '../domain/pitch';
import { embeddedPhoto } from './images';
import { drawShareHeader, fitText, newShareCanvas, roundRect, SHARE_C, SHARE_FONT } from './share';

const PITCH_W = 600;
const ROW_H = 21;

function imageFromPitch(option: FormationOption, players: Map<string, PitchPlayer>): Promise<HTMLImageElement> {
  const side = (ids: string[]) => ids.map((id) => players.get(id) ?? { name: 'Giocatore', roles: [], dispRole: 'MED' });
  const svg = pitchSvg(side(option.team_a), side(option.team_b), option.module_a, option.module_b);
  const [, , width, height] = svg.viewBox.split(' ').map(Number);
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${svg.viewBox}">${svg.inner}</svg>`;
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => image.naturalWidth ? resolve(image) : reject(new Error('Campo non disponibile'));
    image.onerror = () => reject(new Error('Impossibile preparare il campo'));
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  });
}

/** Invito WhatsApp: ogni proposta mostra il campo, le foto e i nomi completi delle squadre. */
export async function drawFormationPollShare(matchId: string, date: string, closesAt: string, options: FormationOption[], data: LeagueData): Promise<HTMLCanvasElement> {
  const roster = new Map(data.dataset.players.map((player) => [player.id, player]));
  const keeperIds = new Set(data.dataset.matches.find((match) => match.id === matchId)?.goalkeeperIds ?? []);
  const ids = [...new Set(options.flatMap((option) => [...option.team_a, ...option.team_b]))];
  const players = new Map(await Promise.all(ids.map(async (id) => {
    const player = roster.get(id);
    return [id, {
      name: player?.name ?? 'Giocatore',
      photo: await embeddedPhoto(photoUrl(data.photos[id])),
      roles: player?.roles ?? [],
      dispRole: primaryRole(player ?? {}),
      fixedGoalkeeper: keeperIds.has(id),
    }] as [string, PitchPlayer];
  })));
  const pitches = await Promise.all(options.map((option) => imageFromPitch(option, players)));

  const W = 900;
  const cards = options.map((option, index) => {
    const pitch = pitches[index]!;
    const pitchH = Math.round(PITCH_W * pitch.naturalHeight / pitch.naturalWidth);
    const rows = Math.ceil(Math.max(option.team_a.length, option.team_b.length) / 2);
    return { option, pitch, pitchH, height: 60 + pitchH + 24 + rows * ROW_H + 18 };
  });
  const H = 260 + cards.reduce((sum, card) => sum + card.height + 12, 0) + 58;
  const { canvas, ctx } = newShareCanvas(W, H);
  drawShareHeader(ctx, W, `Partita del ${formatDate(date)}`);
  ctx.textAlign = 'center';
  ctx.fillStyle = SHARE_C.TXT;
  ctx.font = SHARE_FONT('800 39px');
  ctx.fillText('SCEGLI LE FORMAZIONI', W / 2, 147);
  ctx.font = SHARE_FONT('600 19px');
  ctx.fillStyle = SHARE_C.SUB;
  ctx.fillText('Può votare ogni membro della lega, anche chi non gioca', W / 2, 183);
  const closing = new Date(closesAt).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' });
  ctx.fillStyle = '#f2c94c';
  ctx.font = SHARE_FONT('700 20px');
  ctx.fillText(`Votazione aperta fino al ${closing}`, W / 2, 221);

  let y = 260;
  cards.forEach(({ option, pitch, pitchH, height }) => {
    ctx.fillStyle = SHARE_C.CARD;
    roundRect(ctx, 42, y, W - 84, height, 18);
    ctx.fill();
    ctx.fillStyle = SHARE_C.TXT;
    ctx.textAlign = 'left';
    ctx.font = SHARE_FONT('800 25px');
    ctx.fillText(option.option_no === 1 ? 'Formazione dell’admin' : `Alternativa ${option.option_no}`, 62, y + 37);
    ctx.textAlign = 'right';
    ctx.fillStyle = SHARE_C.SUB;
    ctx.font = SHARE_FONT('700 15px');
    ctx.fillText(`Blu ${option.module_a?.notation ?? 'auto'}  ·  Bianchi ${option.module_b?.notation ?? 'auto'}`, W - 62, y + 35);
    const pitchY = y + 52;
    ctx.save();
    roundRect(ctx, (W - PITCH_W) / 2, pitchY, PITCH_W, pitchH, 13);
    ctx.clip();
    ctx.drawImage(pitch, (W - PITCH_W) / 2, pitchY, PITCH_W, pitchH);
    ctx.restore();

    const rosterY = pitchY + pitchH + 15;
    const sides = [
      { label: 'BLU', ids: option.team_a, x: 70, color: SHARE_C.BLUE },
      { label: 'BIANCHI', ids: option.team_b, x: 465, color: SHARE_C.WHITE },
    ];
    sides.forEach((side) => {
      ctx.textAlign = 'left';
      ctx.fillStyle = side.color;
      ctx.font = SHARE_FONT('800 16px');
      ctx.fillText(side.label, side.x, rosterY + 7);
      ctx.fillStyle = SHARE_C.TXT;
      ctx.font = SHARE_FONT('600 14px');
      side.ids.forEach((id, index) => {
        const x = side.x + (index % 2) * 178;
        const lineY = rosterY + 31 + Math.floor(index / 2) * ROW_H;
        ctx.fillText(fitText(ctx, players.get(id)?.name ?? 'Giocatore', 164), x, lineY);
      });
    });
    y += height + 12;
  });
  ctx.fillStyle = '#f2c94c';
  ctx.textAlign = 'center';
  ctx.font = SHARE_FONT('800 22px');
  ctx.fillText('Apri il link nel messaggio e scegli la tua formazione', W / 2, H - 29);
  return canvas;
}
