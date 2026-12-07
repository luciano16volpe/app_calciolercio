import type { FormationOption } from '../data/formationPolls';
import { formatDate } from '../domain/format';
import { drawShareHeader, fitText, newShareCanvas, roundRect, SHARE_C, SHARE_FONT } from './share';

/** Invito al voto con un elenco affiancato delle due squadre per proposta. */
export function drawFormationPollShare(
  date: string,
  closesAt: string,
  options: FormationOption[],
  names: ReadonlyMap<string, string>,
): HTMLCanvasElement {
  const width = 720;
  const margin = 30;
  const cardWidth = width - 2 * margin;
  const rowHeight = 29;
  const cardGap = 12;
  const cards = options.map((option) => ({
    option,
    height: 92 + Math.max(option.team_a.length, option.team_b.length, 1) * rowHeight,
  }));
  const firstCardY = 218;
  const height = firstCardY + cards.reduce((total, card) => total + card.height + cardGap, 0) + 52;
  const { canvas, ctx } = newShareCanvas(width, height);
  drawShareHeader(ctx, width, `Partita del ${formatDate(date)}`);
  ctx.textAlign = 'center';
  ctx.fillStyle = SHARE_C.TXT;
  ctx.font = SHARE_FONT('800 36px');
  ctx.fillText('VOTA LE FORMAZIONI', width / 2, 148);
  const closing = new Date(closesAt).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' });
  ctx.fillStyle = '#f2c94c';
  ctx.font = SHARE_FONT('700 21px');
  ctx.fillText(`Votazione aperta fino al ${closing}`, width / 2, 184);

  let y = firstCardY;
  for (const { option, height: cardHeight } of cards) {
    ctx.fillStyle = SHARE_C.CARD;
    roundRect(ctx, margin, y, cardWidth, cardHeight, 16);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = SHARE_C.TXT;
    ctx.font = SHARE_FONT('800 25px');
    const title = option.option_no === 1 ? 'Formazione dell’admin' : `Alternativa ${option.option_no}`;
    ctx.fillText(title, margin + 20, y + 34);

    ctx.fillStyle = 'rgba(255,255,255,.16)';
    ctx.fillRect(margin + 20, y + 48, cardWidth - 40, 1);
    ctx.fillRect(width / 2, y + 60, 1, cardHeight - 76);
    const teams = [
      { label: 'BLU', ids: option.team_a, module: option.module_a, x: margin + 20, color: SHARE_C.BLUE },
      { label: 'BIANCHI', ids: option.team_b, module: option.module_b, x: width / 2 + 20, color: SHARE_C.WHITE },
    ];
    const columnWidth = cardWidth / 2 - 40;
    for (const team of teams) {
      ctx.fillStyle = team.color;
      ctx.font = SHARE_FONT('800 19px');
      const label = team.module?.notation ? `${team.label} · ${team.module.notation}` : team.label;
      ctx.fillText(fitText(ctx, label, columnWidth), team.x, y + 78);

      ctx.fillStyle = SHARE_C.TXT;
      ctx.font = SHARE_FONT('600 22px');
      team.ids.forEach((id, index) => {
        ctx.fillText(fitText(ctx, names.get(id) ?? 'Giocatore', columnWidth), team.x, y + 107 + index * rowHeight);
      });
    }
    y += cardHeight + cardGap;
  }

  ctx.fillStyle = '#f2c94c';
  ctx.textAlign = 'center';
  ctx.font = SHARE_FONT('800 21px');
  ctx.fillText('Apri il link nel messaggio per votare', width / 2, height - 23);
  return canvas;
}
