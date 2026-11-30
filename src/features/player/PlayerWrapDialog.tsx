import { useEffect, useState } from 'react';
import { useImageTools } from '../../app/ImageViewer';
import { drawPlayerWrap } from '../../canvas/playerWrap';
import { loadImage } from '../../canvas/images';
import { usePlayerWrapVotes, type WrapVoteBias } from '../../data/playerWrapVotes';
import { initials } from '../../domain/format';
import type { PlayerWrap } from '../../domain/playerWrap';
import { wrapStory } from '../../domain/wrapStory';
import { wrapPages } from '../../domain/wrapPages';

const decimal = (n: number | null | undefined) => n == null ? '—' : n.toFixed(2).replace('.', ',');

function VoteBias({ title, bias, kind }: { title: string; bias: WrapVoteBias; kind: 'above' | 'below' }) {
  return <div className={`player-wrap-vote-bias ${kind}`}><span>{title}</span><strong>{bias.name}</strong>
    <p>Nell’{bias.percent}% delle {bias.votes} partite l’hai votato {kind === 'above' ? 'sopra' : 'sotto'} la media degli altri.</p>
    <small>{bias.delta > 0 ? '+' : ''}{decimal(bias.delta)} punti in media rispetto agli altri votanti</small></div>;
}

export function PlayerWrapDialog({ leagueId, playerId, name, photo, wrap, onClose }: { leagueId: string; playerId: string; name: string; photo: string | null; wrap: PlayerWrap | null; onClose: () => void }) {
  const { showImage } = useImageTools();
  const [chapter, setChapter] = useState(0);
  const voteInsights = usePlayerWrapVotes(leagueId, playerId, wrap?.start, wrap?.end);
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
  const pages = wrap ? wrapPages(wrap, !!(voteInsights.data?.favored || voteInsights.data?.penalized)) : [];
  const activeChapter = Math.min(chapter, pages.length - 1);
  const page = pages[activeChapter];
  const stats = wrap?.stats;
  return <div className="player-wrap-overlay" role="dialog" aria-modal="true" aria-label={`Wrap di ${name}`} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="player-wrap-panel">
      <div className="player-wrap-topbar"><span className="player-wrap-brand">CALCIO LERCIO <i /> WRAP</span><button type="button" className="player-wrap-close" aria-label="Chiudi Wrap" onClick={onClose}>✕</button></div>
      {!wrap || !story ? <div className="player-wrap-no-season"><span>✦</span><h2>La prossima storia sarà tua.</h2><p>Non c’è ancora una stagione conclusa da raccontare per {name}.</p></div> : <>
        <div className="player-wrap-progress" aria-label={`Pagina ${activeChapter + 1} di ${pages.length}`}>{pages.map((item, index) => <button key={`${item.kind}-${index}`} type="button" className={index <= activeChapter ? 'active' : ''} aria-label={item.label} aria-current={index === activeChapter ? 'step' : undefined} onClick={() => setChapter(index)} />)}</div>
        <main className={`player-wrap-stage player-wrap-stage-${page?.kind}`} key={activeChapter}>
          {page?.kind === 'cover' ? <div className="player-wrap-cover">
            <div className="player-wrap-cover-art" aria-hidden="true"><div className="player-wrap-orbit" /><div className="player-wrap-photo">{photo ? <img src={photo} alt="" /> : <span>{initials(name)}</span>}</div><span className="player-wrap-cover-number">{String(stats?.pres ?? 0).padStart(2, '0')}</span></div>
            <div className="player-wrap-cover-copy"><span className="player-wrap-kicker">LA STAGIONE DI {wrap.season.toUpperCase()}</span><h2>{name}</h2><p>{story.headline}</p></div>
            <div className="player-wrap-cover-bottom"><span>{stats?.pres ?? 0} {stats?.pres === 1 ? 'PRESENZA' : 'PRESENZE'}</span><span>{stats?.w ?? 0} {stats?.w === 1 ? 'VITTORIA' : 'VITTORIE'}</span><span>{wrap.awards.length} {wrap.awards.length === 1 ? 'PREMIO' : 'PREMI'}</span></div>
          </div> : null}
          {page?.kind === 'impact' ? <div className="player-wrap-numbers-story">
            <span className="player-wrap-kicker">IL TUO IMPATTO</span><h2>Il tuo segno<br />sul campo.</h2>
            <div className="player-wrap-spotlight"><span className="player-wrap-spotlight-value">{story.spotlight.value}</span><div><strong>{story.spotlight.label}</strong><p>{story.spotlight.sentence}</p></div></div>
            <div className="player-wrap-mini-stats"><div><b>{stats?.goals ?? 0}</b><small>GOL</small></div><div><b>{stats?.assist ?? 0}</b><small>ASSIST</small></div><div><b>{stats?.meta ?? 0}</b><small>METE</small></div><div><b>{decimal(stats?.voteAvg)}</b><small>MEDIA VOTO</small></div></div>
            <p className="player-wrap-votes">{stats?.votes.length ?? 0} {stats?.votes.length === 1 ? 'pagella' : 'pagelle'} con voto ufficiale</p>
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
            ] as const).filter(([, pair]) => pair).map(([label, pair, result]) => pair && <div className="player-wrap-pair" key={label}>
              <span>{label}</span><strong>{pair.name}</strong><small>{Math.round(pair[result] / pair.n * 100)}% · {pair[result]} su {pair.n} partite</small>
            </div>)}
            {!Object.values(wrap.pairs).some(Boolean) ? <p className="player-wrap-connection-empty">Nessuna coppia con almeno 3 partite nella stagione.</p> : null}
          </div> : null}
          {page?.kind === 'votes' ? <div className="player-wrap-connections player-wrap-votes-story">
            <span className="player-wrap-kicker">LE TUE VOTAZIONI</span><h2>Le tue scelte<br />in pagella.</h2>
            {voteInsights.data?.favored ? <VoteBias title="Il più premiato da te" bias={voteInsights.data.favored} kind="above" /> : null}
            {voteInsights.data?.penalized ? <VoteBias title="Il più penalizzato da te" bias={voteInsights.data.penalized} kind="below" /> : null}
            {voteInsights.data && !voteInsights.data.favored && !voteInsights.data.penalized ? <p className="player-wrap-connection-empty">Servono almeno due voti comparabili per lo stesso giocatore.</p> : null}
            {!voteInsights.data ? <p className="player-wrap-connection-empty">{voteInsights.isFetching ? 'Analisi dei voti in corso…' : 'Curiosità sui voti non disponibili per questa stagione.'}</p> : null}
            {voteInsights.data?.rated_matches ? <p className="player-wrap-vote-method">Confronto sui sondaggi chiusi: {voteInsights.data.rated_matches} {voteInsights.data.rated_matches === 1 ? 'partita votata' : 'partite votate'}.</p> : null}
          </div> : null}
          {page?.kind === 'awards' ? <div className="player-wrap-honours">
            <span className="player-wrap-kicker">I TUOI RICONOSCIMENTI</span><h2>Quello che<br />resta.</h2>
            {page.items.length ? page.items.map((award) => <div className={`player-wrap-feature-award${award.shame ? ' player-wrap-feature-award-shame' : ''}`} key={award.title}>
              <span>PREMIO DI STAGIONE</span><strong>{award.title}</strong><p>{award.description}</p><b>{award.value}</b></div>) : <div className="player-wrap-feature-award player-wrap-feature-award-empty"><span>IL TUO MOMENTO</span><strong>{stats?.pres ? 'Sempre in campo.' : 'Il prossimo capitolo ti aspetta.'}</strong><p>{stats?.pres ? `${stats.pres} ${stats.pres === 1 ? 'partita giocata' : 'partite giocate'} in questa stagione.` : 'Ogni stagione è una nuova occasione.'}</p></div>}
            {wrap.status === 'in chiusura' ? <p className="player-wrap-provisional">La stagione è in chiusura: i premi possono ancora cambiare.</p> : null}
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
