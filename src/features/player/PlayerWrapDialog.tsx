import { useEffect, useRef, useState, type TouchEvent } from 'react';
import { useImageTools } from '../../app/ImageViewer';
import { drawPlayerWrap } from '../../canvas/playerWrap';
import { loadImage } from '../../canvas/images';
import { usePlayerWrapTexts, usePlayerWrapVotes } from '../../data/playerWrapVotes';
import { photoUrl, type LeagueData } from '../../data/queries';
import { formatDate, initials } from '../../domain/format';
import { wrapVoteSummary, type PlayerWrap } from '../../domain/playerWrap';
import { wrapStory } from '../../domain/wrapStory';
import { wrapPages } from '../../domain/wrapPages';
import { wrapTheme } from '../../domain/wrapTheme';

const outcomeLabel = { W: 'VITTORIA', D: 'PAREGGIO', L: 'SCONFITTA' } as const;
const decimal = (n: number | null | undefined, digits = 2) => n == null ? '—' : n.toFixed(digits).replace('.', ',');

export function PlayerWrapDialog({ leagueId, playerId, name, photo, photos, wrap, textVersion, onClose }: { leagueId: string; playerId: string; name: string; photo: string | null; photos: LeagueData['photos']; wrap: PlayerWrap | null; textVersion?: string; onClose: () => void }) {
  const { showImage } = useImageTools();
  const [chapter, setChapter] = useState(0);
  const [impactDetail, setImpactDetail] = useState<string>();
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const voteInsights = usePlayerWrapVotes(leagueId, playerId, wrap?.start, wrap?.end);
  const texts = usePlayerWrapTexts(playerId, wrap?.timeline.map((match) => match.matchId) ?? [], textVersion);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.stopImmediatePropagation(); onClose(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  const create = () => {
    if (!wrap) return;
    const canvas = loadImage(photo).then((image) => drawPlayerWrap(name, wrap, image, voteInsights.data));
    showImage(`Wrap ${wrap.season} · ${name}`, canvas, `wrap_${wrap.season.replace(/\s+/g, '_')}_${name.replace(/\s+/g, '_')}.png`,
      `Il Wrap di ${name} · ${wrap.season}`);
  };
  const story = wrap ? wrapStory(wrap) : null;
  const pages = wrap ? wrapPages(wrap) : [];
  const activeChapter = Math.min(chapter, pages.length - 1);
  const onTouchStart = (event: TouchEvent<HTMLElement>) => {
    const touch = event.touches.length === 1 ? event.touches[0] : null;
    touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  };
  const onTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    const end = event.changedTouches[0];
    if (!start || !end || event.touches.length) return;
    const dx = end.clientX - start.x;
    const dy = end.clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.35) return;
    setChapter((current) => Math.max(0, Math.min(pages.length - 1, current + (dx < 0 ? 1 : -1))));
  };
  const page = pages[activeChapter];
  const stats = wrap?.stats;
  const officialVotes = wrapVoteSummary(stats);
  const pagelle = [...(wrap?.timeline ?? [])].reverse().map((match) => ({ text: texts.data?.[match.matchId], result: match.result }));
  const communityEntry = pagelle.find(({ text }) => text && (text.communityTitle || text.communityDescription));
  const communityText = communityEntry?.text;
  const editorText = pagelle.find(({ text }) => text && (text.editorTitle || text.editorDescription))?.text;
  const impactDetails = [
    { key: 'community', label: 'Votanti', available: !!communityText },
    { key: 'editor', label: 'Editore', available: !!editorText },
    { key: 'bias', label: 'Voti dati', available: !!(voteInsights.data?.favored || voteInsights.data?.penalized) },
  ].filter((detail) => detail.available);
  const visibleDetail = impactDetails.find((detail) => detail.key === impactDetail) ?? impactDetails[0];
  return <div className="player-wrap-overlay" role="dialog" aria-modal="true" aria-label={`Wrap di ${name}`} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className={`player-wrap-panel player-wrap-${wrap ? wrapTheme(wrap.start) : 'winter'}`}>
      <div className="player-wrap-topbar"><span className="player-wrap-brand">CALCIO LERCIO <i /> WRAP</span><button type="button" className="player-wrap-close" aria-label="Chiudi Wrap" onClick={onClose}>✕</button></div>
      {!wrap || !story ? <div className="player-wrap-no-season"><span>✦</span><h2>La prossima storia sarà tua.</h2><p>Non c’è ancora una stagione conclusa da raccontare per {name}.</p></div> : <>
        <div className="player-wrap-progress" aria-label={`Pagina ${activeChapter + 1} di ${pages.length}`}>{pages.map((item, index) => <button key={`${item.kind}-${index}`} type="button" className={index <= activeChapter ? 'active' : ''} aria-label={item.label} aria-current={index === activeChapter ? 'step' : undefined} onClick={() => setChapter(index)} />)}</div>
        <main className={`player-wrap-stage player-wrap-stage-${page?.kind}`} key={activeChapter}
          onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onTouchCancel={() => { touchStart.current = null; }}>
          {page?.kind === 'cover' ? <div className="player-wrap-cover">
            <div className="player-wrap-cover-art" aria-hidden="true"><div className="player-wrap-orbit" /><div className="player-wrap-photo">{photo ? <img src={photo} alt="" /> : <span>{initials(name)}</span>}</div><span className="player-wrap-cover-number">{String(stats?.pres ?? 0).padStart(2, '0')}</span></div>
            <div className="player-wrap-cover-copy"><span className="player-wrap-kicker">LA STAGIONE DI {wrap.season.toUpperCase()}</span><h2>{name}</h2><p>{story.headline}</p></div>
            <div className="player-wrap-cover-bottom"><span>{stats?.pres ?? 0} {stats?.pres === 1 ? 'PRESENZA' : 'PRESENZE'}</span><span>{stats?.w ?? 0} {stats?.w === 1 ? 'VITTORIA' : 'VITTORIE'}</span><span>{wrap.awards.length} {wrap.awards.length === 1 ? 'PREMIO' : 'PREMI'}</span></div>
          </div> : null}
          {page?.kind === 'impact' ? <div className="player-wrap-numbers-story player-wrap-impact">
            <h2>Il tuo segno sul campo.</h2>
            <div className="player-wrap-spotlight"><span className="player-wrap-spotlight-value">{story.spotlight.value}</span><div><strong>{story.spotlight.label}</strong><p>{story.spotlight.sentence}</p></div></div>
            <div className="player-wrap-mini-stats"><div><b>{stats?.goals ?? 0}</b><small>GOL</small></div><div><b>{stats?.assist ?? 0}</b><small>ASSIST</small></div><div><b>{stats?.meta ?? 0}</b><small>METE</small></div></div>
            <div className="player-wrap-impact-votes" role="group" aria-label="Pagelle ufficiali">
              <div><small>ULTIMO VOTO UFFICIALE</small><b>{decimal(officialVotes.latest?.v, 1)}</b></div>
              <div><small>MEDIA</small><b>{decimal(officialVotes.average)}</b></div>
              <div><small>MIGLIORE</small><b>{decimal(officialVotes.best, 1)}</b></div>
              <span>{officialVotes.count === 1 ? '1 pagella ufficiale' : `${officialVotes.count} pagelle ufficiali`}
                {officialVotes.latest?.date ? ` · Ultima del ${formatDate(officialVotes.latest.date)}` : ''}</span>
            </div>
            {impactDetails.length > 1 ? <div className="player-wrap-impact-controls" role="group" aria-label="Dettagli della stagione">
              {impactDetails.map((detail) => <button key={detail.key} type="button" aria-pressed={visibleDetail?.key === detail.key}
                onClick={() => setImpactDetail(detail.key)}>{detail.label}</button>)}
            </div> : null}
            {visibleDetail?.key === 'community' || visibleDetail?.key === 'editor' ? <div className="player-wrap-impact-pagelle">
              {visibleDetail.key === 'community' && communityText ? <div><small>VOTANTI{communityEntry ? <> · <span className="player-wrap-outcome" data-outcome={communityEntry.result}>{outcomeLabel[communityEntry.result]}</span></> : null}</small>{communityText.communityTitle ? <strong>{communityText.communityTitle}</strong> : null}{communityText.communityDescription ? <p>{communityText.communityDescription}</p> : null}</div> : null}
              {visibleDetail.key === 'editor' && editorText ? <div><small>EDITORE</small>{editorText.editorTitle ? <strong>{editorText.editorTitle}</strong> : null}{editorText.editorDescription ? <p>{editorText.editorDescription}</p> : null}</div> : null}
            </div> : null}
            {visibleDetail?.key === 'bias' && voteInsights.data ? <div className="player-wrap-impact-bias">
              <small>COME HAI VOTATO GLI ALTRI</small>
              {voteInsights.data.favored ? <div><span>Più premiato</span><strong>{voteInsights.data.favored.name}</strong><b>{voteInsights.data.favored.percent}% · {voteInsights.data.favored.votes} voti</b></div> : null}
              {voteInsights.data.penalized ? <div><span>Più penalizzato</span><strong>{voteInsights.data.penalized.name}</strong><b>{voteInsights.data.penalized.percent}% · {voteInsights.data.penalized.votes} voti</b></div> : null}
            </div> : null}
          </div> : null}
          {page?.kind === 'record' ? <div className="player-wrap-numbers-story player-wrap-record-story">
            <span className="player-wrap-kicker">I TUOI RISULTATI</span><h2>Partita dopo<br />partita.</h2>
            <div className="player-wrap-record-hero"><strong>{story.winRate}%</strong><span>DI VITTORIE</span></div>
            <div className="player-wrap-stat-line"><span>Partite giocate</span><strong>{stats?.pres ?? 0}</strong></div>
            <div className="player-wrap-stat-line"><span>Vittorie</span><strong>{stats?.w ?? 0} <small>/ {stats?.pres ?? 0}</small></strong></div>
            <div className="player-wrap-win-track" aria-label={`${story.winRate}% di vittorie`}><span style={{ width: `${story.winRate}%` }} /></div>
            <div className="player-wrap-win-caption">{story.winRate}% di vittorie · {stats?.d ?? 0} pareggi · {stats?.l ?? 0} sconfitte</div>
          </div> : null}
          {page?.kind === 'pairs' ? <div className="player-wrap-connections">
            <span className="player-wrap-kicker">LE TUE COPPIE</span><h2>Con chi hai<br />fatto storia.</h2>
            <div className="player-wrap-connection-heading">IN CAMPO</div>
            {([
              ['Compagno d’oro', wrap.pairs.friend, 'w'],
              ['Compagno maledetto', wrap.pairs.cursed, 'l'],
              ['Bestia nera', wrap.pairs.nemesis, 'l'],
              ['Vittima preferita', wrap.pairs.victim, 'w'],
            ] as const).filter(([, pair]) => pair).map(([label, pair, result]) => {
              if (!pair) return null;
              const pairPhoto = pair.playerId ? photoUrl(photos[pair.playerId]) : null;
              return <div className={`player-wrap-pair${pairPhoto ? ' player-wrap-pair-photo' : ''}`} key={label}>
                {pairPhoto ? <img src={pairPhoto} alt="" loading="lazy" /> : null}
                <span>{label}</span><strong>{pair.name}</strong><small>{Math.round(pair[result] / pair.n * 100)}% · {pair[result]} su {pair.n} partite</small>
              </div>;
            })}
            {!Object.values(wrap.pairs).some(Boolean) ? <p className="player-wrap-connection-empty">Nessuna coppia con almeno 3 partite nella stagione.</p> : null}
          </div> : null}
          {page?.kind === 'awards' ? <div className="player-wrap-honours">
            <span className="player-wrap-kicker">I TUOI RICONOSCIMENTI</span><h2>Quello che<br />resta.</h2>
            {page.items.length ? page.items.map((award) => <div className={`player-wrap-feature-award${award.shame ? ' player-wrap-feature-award-shame' : ''}`} key={award.title}>
              <span>PREMIO DI STAGIONE</span><strong>{award.title}</strong><p>{award.description}</p><b>{award.value}</b></div>) : <div className="player-wrap-feature-award player-wrap-feature-award-empty"><span>IL TUO MOMENTO</span><strong>{stats?.pres ? 'Sempre in campo.' : 'Il prossimo capitolo ti aspetta.'}</strong><p>{stats?.pres ? `${stats.pres} ${stats.pres === 1 ? 'partita giocata' : 'partite giocate'} in questa stagione.` : 'Ogni stagione è una nuova occasione.'}</p></div>}
            {wrap.status !== 'chiusa' ? <p className="player-wrap-provisional">{wrap.status === 'in corso' ? 'La stagione non è ancora finita: numeri e premi possono cambiare.' : 'La stagione è in chiusura: i premi possono ancora cambiare.'}</p> : null}
          </div> : null}
          {page?.kind === 'feats' ? <div className="player-wrap-honours player-wrap-feats-page"><span className="player-wrap-kicker">LE TUE IMPRESE</span><h2>Momenti da<br />ricordare.</h2>
            {page.items.map((feat) => <div className="player-wrap-feat-card" key={feat.title}><strong>{feat.title}</strong><span>×{feat.count}</span><small>{feat.description}</small></div>)}
          </div> : null}
        </main>
        <footer className="player-wrap-actions"><div className="player-wrap-navigation"><button type="button" onClick={() => setChapter(Math.max(0, activeChapter - 1))} disabled={activeChapter === 0}>Indietro</button><span>{activeChapter + 1} / {pages.length}</span><button type="button" onClick={() => setChapter(Math.min(pages.length - 1, activeChapter + 1))} disabled={activeChapter === pages.length - 1}>Avanti →</button></div><button type="button" className="player-wrap-share" onClick={create}>Crea il poster da condividere ↗</button></footer>
      </>}
    </div>
  </div>;
}
