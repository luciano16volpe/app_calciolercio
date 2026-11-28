import { useEffect, useState } from 'react';
import { useImageTools } from '../../app/ImageViewer';
import { drawPlayerWrap } from '../../canvas/playerWrap';
import { loadImage } from '../../canvas/images';
import { usePlayerWrapVotes, type WrapVoteBias } from '../../data/playerWrapVotes';
import { initials } from '../../domain/format';
import type { PlayerWrap } from '../../domain/playerWrap';
import { wrapStory } from '../../domain/wrapStory';

const decimal = (n: number | null | undefined) => n == null ? '—' : n.toFixed(2).replace('.', ',');
const chapters = ['La tua stagione', 'I tuoi numeri', 'Coppie e voti', 'I tuoi premi'];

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
  const stats = wrap?.stats;
  const positiveAwards = wrap?.awards.filter((award) => !award.shame) ?? [];
  const otherAwards = wrap?.awards.filter((award) => award.shame) ?? [];
  return <div className="player-wrap-overlay" role="dialog" aria-modal="true" aria-label={`Wrap di ${name}`} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="player-wrap-panel">
      <div className="player-wrap-topbar"><span className="player-wrap-brand">CALCIO LERCIO <i /> WRAP</span><button type="button" className="player-wrap-close" aria-label="Chiudi Wrap" onClick={onClose}>✕</button></div>
      {!wrap || !story ? <div className="player-wrap-no-season"><span>✦</span><h2>La prossima storia sarà tua.</h2><p>Non c’è ancora una stagione conclusa da raccontare per {name}.</p></div> : <>
        <div className="player-wrap-progress" aria-label={`Capitolo ${chapter + 1} di ${chapters.length}`}>{chapters.map((label, index) => <button key={label} type="button" className={index <= chapter ? 'active' : ''} aria-label={label} aria-current={index === chapter ? 'step' : undefined} onClick={() => setChapter(index)} />)}</div>
        <main className={`player-wrap-stage player-wrap-stage-${chapter}`} key={chapter}>
          {chapter === 0 ? <div className="player-wrap-cover">
            <div className="player-wrap-cover-art" aria-hidden="true"><div className="player-wrap-orbit" /><div className="player-wrap-photo">{photo ? <img src={photo} alt="" /> : <span>{initials(name)}</span>}</div><span className="player-wrap-cover-number">{String(stats?.pres ?? 0).padStart(2, '0')}</span></div>
            <div className="player-wrap-cover-copy"><span className="player-wrap-kicker">LA STAGIONE DI {wrap.season.toUpperCase()}</span><h2>{name}</h2><p>{story.headline}</p></div>
            <div className="player-wrap-cover-bottom"><span>{stats?.pres ?? 0} {stats?.pres === 1 ? 'PRESENZA' : 'PRESENZE'}</span><span>{stats?.w ?? 0} {stats?.w === 1 ? 'VITTORIA' : 'VITTORIE'}</span><span>{wrap.awards.length} {wrap.awards.length === 1 ? 'PREMIO' : 'PREMI'}</span></div>
          </div> : null}
          {chapter === 1 ? <div className="player-wrap-numbers-story">
            <span className="player-wrap-kicker">CAPITOLO 02 / I NUMERI</span><h2>Il tuo segno<br />sul campo.</h2>
            <div className="player-wrap-spotlight"><span className="player-wrap-spotlight-value">{story.spotlight.value}</span><div><strong>{story.spotlight.label}</strong><p>{story.spotlight.sentence}</p></div></div>
            <div className="player-wrap-stat-line"><span>Partite giocate</span><strong>{stats?.pres ?? 0}</strong></div>
            <div className="player-wrap-stat-line"><span>Vittorie</span><strong>{stats?.w ?? 0} <small>/ {stats?.pres ?? 0}</small></strong></div>
            <div className="player-wrap-win-track" aria-label={`${story.winRate}% di vittorie`}><span style={{ width: `${story.winRate}%` }} /></div>
            <div className="player-wrap-win-caption">{story.winRate}% di vittorie · {stats?.d ?? 0} pareggi · {stats?.l ?? 0} sconfitte</div>
            <div className="player-wrap-mini-stats"><div><b>{stats?.goals ?? 0}</b><small>GOL</small></div><div><b>{stats?.assist ?? 0}</b><small>ASSIST</small></div><div><b>{stats?.meta ?? 0}</b><small>METE</small></div><div><b>{decimal(stats?.voteAvg)}</b><small>MEDIA VOTO</small></div></div>
            <p className="player-wrap-votes">{stats?.votes.length ?? 0} {stats?.votes.length === 1 ? 'pagella' : 'pagelle'} con voto ufficiale</p>
          </div> : null}
          {chapter === 2 ? <div className="player-wrap-connections">
            <span className="player-wrap-kicker">CAPITOLO 03 / LE CONNESSIONI</span><h2>Con chi hai<br />fatto storia.</h2>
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
            <div className="player-wrap-connection-heading">NELLE VOTAZIONI</div>
            {voteInsights.data?.favored ? <VoteBias title="Il più premiato da te" bias={voteInsights.data.favored} kind="above" /> : null}
            {voteInsights.data?.penalized ? <VoteBias title="Il più penalizzato da te" bias={voteInsights.data.penalized} kind="below" /> : null}
            {voteInsights.data && !voteInsights.data.favored && !voteInsights.data.penalized ? <p className="player-wrap-connection-empty">Servono almeno due voti comparabili per lo stesso giocatore.</p> : null}
            {!voteInsights.data ? <p className="player-wrap-connection-empty">{voteInsights.isFetching ? 'Analisi dei voti in corso…' : 'Curiosità sui voti non disponibili per questa stagione.'}</p> : null}
            {voteInsights.data?.rated_matches ? <p className="player-wrap-vote-method">Confronto sui sondaggi chiusi: {voteInsights.data.rated_matches} {voteInsights.data.rated_matches === 1 ? 'partita votata' : 'partite votate'}.</p> : null}
          </div> : null}
          {chapter === 3 ? <div className="player-wrap-honours">
            <span className="player-wrap-kicker">CAPITOLO 04 / I RICONOSCIMENTI</span><h2>Quello che<br />resta.</h2>
            {positiveAwards.length ? <div className="player-wrap-feature-award"><span>IL TUO MOMENTO</span><strong>{positiveAwards[0]?.title}</strong><p>{positiveAwards[0]?.description}</p><b>{positiveAwards[0]?.value}</b></div> : <div className="player-wrap-feature-award player-wrap-feature-award-empty"><span>IL TUO MOMENTO</span><strong>{stats?.pres ? 'Sempre in campo.' : 'Il prossimo capitolo ti aspetta.'}</strong><p>{stats?.pres ? `${stats.pres} ${stats.pres === 1 ? 'partita giocata' : 'partite giocate'} in questa stagione.` : 'Ogni stagione è una nuova occasione.'}</p></div>}
            {positiveAwards.slice(1).map((award) => <div className="player-wrap-honour-row" key={award.title}><span>{award.title}</span><b>{award.value}</b></div>)}
            {otherAwards.map((award) => <div className="player-wrap-honour-row player-wrap-honour-row-shame" key={award.title}><span>{award.title}</span><b>{award.value}</b></div>)}
            {wrap.feats.length ? <div className="player-wrap-feats"><span>IMPRESE DA RICORDARE</span>{wrap.feats.map((feat) => <div key={feat.title}><strong>{feat.title}</strong><b>×{feat.count}</b></div>)}</div> : null}
            {wrap.status === 'in chiusura' ? <p className="player-wrap-provisional">La stagione è in chiusura: i premi possono ancora cambiare.</p> : null}
          </div> : null}
        </main>
        <footer className="player-wrap-actions"><div className="player-wrap-navigation"><button type="button" onClick={() => setChapter((value) => Math.max(0, value - 1))} disabled={chapter === 0}>Indietro</button><span>{chapter + 1} / {chapters.length}</span><button type="button" onClick={() => setChapter((value) => Math.min(chapters.length - 1, value + 1))} disabled={chapter === chapters.length - 1}>Avanti →</button></div><button type="button" className="player-wrap-share" onClick={create}>Crea il poster da condividere ↗</button></footer>
      </>}
    </div>
  </div>;
}
