import { useEffect, useMemo, useRef, useState, type TouchEvent } from 'react';
import { photoUrl, type LeagueData } from '../../data/queries';
import { initials } from '../../domain/format';
import { CEREMONY, type LeagueWrap, type WrapAward, type WrapPlayerCard } from '../../domain/leagueWrap';
import type { WrapSection } from '../../domain/leagueWrap/awards';
import { wrapTheme } from '../../domain/wrapTheme';

const decimal = (n: number | null | undefined, digits = 2) => n == null ? 'N/D' : n.toFixed(digits).replace('.', ',');
const pct = (n: number | null | undefined) => n == null ? 'N/D' : `${Math.round(n * 100)}%`;
const shortDate = (iso?: string) => iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) : '';
const OUTCOME = { W: 'VITTORIA', L: 'SCONFITTA', D: 'PAREGGIO' } as const;

type Page =
  | { kind: 'cover'; label: string }
  | { kind: 'numbers'; label: string }
  | { kind: 'section'; label: string; kicker: string; heading: string; section: WrapSection }
  | { kind: 'cards'; label: string }
  | { kind: 'ceremony'; label: string };

const SECTIONS: Array<{ section: WrapSection; label: string; kicker: string; heading: string }> = [
  { section: 'goals', label: 'Marcatori', kicker: 'LA SCARPA D\'ORO', heading: 'Chi l\'ha messa dentro.' },
  { section: 'assist', label: 'Assist', kicker: 'I BENEFATTORI DELLA LEGA', heading: 'Chi ha fatto godere gli altri.' },
  { section: 'votes', label: 'Pagelle', kicker: 'HALL OF FAME E HALL OF SHAME', heading: 'Le pagelle non mentono.' },
  { section: 'trend', label: 'Andamento', kicker: 'COSTANZA E IMPREVEDIBILITÀ', heading: 'Su e giù per la stagione.' },
  { section: 'horrors', label: 'Orrori', kicker: 'IL MUSEO DEGLI ORRORI', heading: 'Mete, autogol e rigori.' },
  { section: 'results', label: 'Risultati', kicker: 'VITTORIE E SCONFITTE', heading: 'Il tabellone ha parlato.' },
  { section: 'presence', label: 'Presenze', kicker: 'CHI C\'ERA E CHI NO', heading: 'Presenti, assenti, dispersi.' },
  { section: 'pairs', label: 'Coppie', kicker: 'COPPIE E RIVALITÀ', heading: 'Amori e odi da campo.' },
  { section: 'records', label: 'Record', kicker: 'IL GUINNESS DEI DISAGI', heading: 'I record della stagione.' },
];

function Winners({ award }: { award: WrapAward }) {
  return <div className="league-wrap-winners">{award.winners.map((w, i) => <div key={i} className="league-wrap-winner">
    <strong>{w.names.join(' & ') || '—'}</strong>
    <b>{w.valueLabel}</b>
    {w.detail || w.date ? <small>{[w.detail, w.date ? shortDate(w.date) : '', w.result ? OUTCOME[w.result] : ''].filter(Boolean).join(' · ')}</small> : null}
  </div>)}</div>;
}

function AwardCard({ award }: { award: WrapAward }) {
  const [open, setOpen] = useState(false);
  return <article className={`league-wrap-award${award.soft ? ' league-wrap-award-soft' : ''}`}>
    <span className="player-wrap-kicker">{award.title.toUpperCase()}</span>
    <Winners award={award} />
    {award.description ? <p>{award.description}</p> : null}
    <button type="button" className="league-wrap-why" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Chiudi' : 'Perché l\'ha vinto?'}</button>
    {open ? <div className="league-wrap-why-body">
      <p>{award.rule}</p>
      {award.ranking.length > 1 ? <ol>{award.ranking.map((r, i) => <li key={i}><span>{r.position}.</span> {r.names.join(' & ')} <b>{r.valueLabel}</b></li>)}</ol> : null}
    </div> : null}
  </article>;
}

function PlayerSheet({ card, data, wrap, onClose }: { card: WrapPlayerCard; data: LeagueData; wrap: LeagueWrap; onClose: () => void }) {
  const n = card.numbers;
  const photo = card.id ? photoUrl(data.photos[card.id]) : null;
  const won = wrap.awards.filter((a) => card.awards.includes(a.id));
  return <div className="league-wrap-sheet" role="dialog" aria-label={`Scheda di ${card.name}`}>
    <button type="button" className="player-wrap-close league-wrap-sheet-close" aria-label="Chiudi la scheda" onClick={onClose}>✕</button>
    <div className="league-wrap-sheet-head">
      <div className="player-wrap-photo league-wrap-avatar">{photo ? <img src={photo} alt="" /> : <span>{initials(card.name)}</span>}</div>
      <div><h3>{card.name}</h3>{card.mention ? <><span className="player-wrap-kicker">{card.mention.title.toUpperCase()}</span><p>{card.mention.description}</p></> : null}</div>
    </div>
    <dl className="league-wrap-sheet-grid">
      {([['Presenze', n.P], ['Gol', n.G], ['Assist', n.A], ['Mete', n.M], ['Autogol', n.AG], ['Rigori sbagliati', n.RS],
        ['Media voto', decimal(n.MV)], ['Migliore', decimal(n.best, 1)], ['Peggiore', decimal(n.worst, 1)], ['Vittorie', pct(n.WR)]] as const)
        .map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
    {card.topTitle ? <p className="league-wrap-sheet-title"><small>TITOLO PIÙ FREQUENTE</small> {card.topTitle}</p> : null}
    {won.length ? <div className="league-wrap-sheet-awards"><small>PREMI</small>{won.map((a) => <span key={a.id}>{a.title}</span>)}</div> : null}
  </div>;
}

export function LeagueWrapDialog({ wrap, data, onClose }: { wrap: LeagueWrap; data: LeagueData; onClose: () => void }) {
  const [chapter, setChapter] = useState(0);
  const [sheet, setSheet] = useState<WrapPlayerCard | null>(null);
  const [index, setIndex] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const pages = useMemo<Page[]>(() => [
    { kind: 'cover', label: 'Copertina' },
    { kind: 'numbers', label: 'La stagione in numeri' },
    ...SECTIONS.filter((s) => (s.section === 'records' ? wrap.records : wrap.awards.filter((a) => a.section === s.section)).length > 0)
      .map((s) => ({ kind: 'section' as const, ...s })),
    { kind: 'cards', label: 'Tutti i giocatori' },
    { kind: 'ceremony', label: 'Cerimonia finale' },
  ], [wrap]);
  const active = Math.min(chapter, pages.length - 1);
  const page = pages[active]!;
  const go = (delta: number) => setChapter((c) => Math.max(0, Math.min(pages.length - 1, c + delta)));
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.stopImmediatePropagation(); if (sheet) setSheet(null); else onClose(); }
      if (event.key === 'ArrowRight') go(1);
      if (event.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });
  const onTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const start = touch.current, end = event.changedTouches[0];
    touch.current = null;
    if (!start || !end) return;
    const dx = end.clientX - start.x, dy = end.clientY - start.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) >= Math.abs(dy) * 1.35) go(dx < 0 ? 1 : -1);
  };
  const num = wrap.numbers;
  const awardsOf = (section: WrapSection) => section === 'records' ? wrap.records : wrap.awards.filter((a) => a.section === section);
  const ceremony = CEREMONY.flatMap((id) => wrap.awards.filter((a) => a.id === id));
  return <div className="player-wrap-overlay" role="dialog" aria-modal="true" aria-label={`Lega Wrapped ${wrap.season.label}`} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className={`player-wrap-panel player-wrap-${wrapTheme(wrap.season.start)} league-wrap-panel`}>
      <div className="player-wrap-topbar">
        <span className="player-wrap-brand">LEGA WRAPPED <i /> {wrap.season.label.toUpperCase()}</span>
        <span className="league-wrap-top-actions">
          <button type="button" className="player-wrap-close" aria-label="Indice delle sezioni" aria-expanded={index} onClick={() => setIndex(!index)}>☰</button>
          <button type="button" className="player-wrap-close" aria-label="Chiudi Lega Wrapped" onClick={onClose}>✕</button>
        </span>
      </div>
      <div className="player-wrap-progress" aria-label={`Pagina ${active + 1} di ${pages.length}`}>{pages.map((p, i) =>
        <button key={p.label} type="button" className={i <= active ? 'active' : ''} aria-label={p.label} aria-current={i === active ? 'step' : undefined} onClick={() => setChapter(i)} />)}</div>
      {index ? <nav className="league-wrap-index" aria-label="Sezioni">{pages.map((p, i) =>
        <button key={p.label} type="button" className={i === active ? 'active' : ''} onClick={() => { setChapter(i); setIndex(false); }}>{p.label}</button>)}</nav> : null}
      <main className="player-wrap-stage league-wrap-stage" key={active}
        onTouchStart={(e) => { const t = e.touches.length === 1 ? e.touches[0] : null; touch.current = t ? { x: t.clientX, y: t.clientY } : null; }}
        onTouchEnd={onTouchEnd} onTouchCancel={() => { touch.current = null; }}>
        {page.kind === 'cover' ? <div className="league-wrap-cover">
          <span className="player-wrap-kicker">{data.league.name.toUpperCase()}</span>
          <h2>Lega<br />Wrapped.</h2>
          <p>{wrap.season.label} · {num.matches} partite · {num.players} giocatori</p>
          {wrap.status !== 'chiusa' ? <p className="player-wrap-provisional">Wrapped provvisorio: aggiornato al {shortDate(wrap.computedOn)}. La stagione {wrap.status === 'in corso' ? 'non è ancora finita' : 'è in chiusura'}.</p> : null}
        </div> : null}
        {page.kind === 'numbers' ? <div className="league-wrap-section">
          <span className="player-wrap-kicker">LA STAGIONE IN NUMERI</span><h2>I numeri<br />della lega.</h2>
          <div className="league-wrap-tiles">
            {([['PARTITE', num.matches], ['GOL', num.goals], ['ASSIST', num.assist], ['METE', num.mete], ['AUTOGOL', num.autogol], ['RIGORI SBAGLIATI', num.rigori],
              ['GOL A PARTITA', decimal(num.goalsPerMatch)], ['MEDIA VOTO', decimal(num.voteAverage)]] as const)
              .map(([label, value]) => <div key={label}><b>{value}</b><small>{label}</small></div>)}
          </div>
          {num.intro.map((line) => <p key={line} className="league-wrap-line">{line}</p>)}
          <div className="league-wrap-facts">
            {num.mostGoals[0] ? <p><small>PIÙ GOL</small> {num.mostGoals.map((m) => `${m.scoreA}-${m.scoreB} il ${shortDate(m.date)}`).join(', ')}</p> : null}
            {num.fewestGoals[0] ? <p><small>MENO GOL</small> {num.fewestGoals.map((m) => `${m.scoreA}-${m.scoreB} il ${shortDate(m.date)}`).join(', ')}</p> : null}
            {num.biggestMargin[0] ? <p><small>DIFFERENZA RETI</small> {num.biggestMargin.map((m) => `${m.scoreA}-${m.scoreB} il ${shortDate(m.date)}`).join(', ')}</p> : null}
            {num.mostNegative[0] ? <p><small>PIÙ ERRORI</small> {num.mostNegative.map((x) => `${x.events} il ${shortDate(x.match.date)}`).join(', ')}</p> : null}
          </div>
          <small className="league-wrap-note">Gol dai risultati ufficiali; gol individuali nelle pagelle: {num.individualGoals}.</small>
        </div> : null}
        {page.kind === 'section' ? <div className="league-wrap-section">
          <span className="player-wrap-kicker">{page.kicker}</span><h2>{page.heading}</h2>
          <div className="league-wrap-list">{awardsOf(page.section).map((a) => <AwardCard key={a.id} award={a} />)}</div>
        </div> : null}
        {page.kind === 'cards' ? <div className="league-wrap-section">
          <span className="player-wrap-kicker">TUTTI I GIOCATORI</span><h2>Nessuno<br />escluso.</h2>
          <div className="league-wrap-people">{wrap.cards.map((card) => {
            const photo = card.id ? photoUrl(data.photos[card.id]) : null;
            const label = card.mention?.title ?? wrap.awards.find((a) => a.id === card.awards[0])?.title ?? '';
            return <button type="button" key={card.key} className="league-wrap-person" onClick={() => setSheet(card)}>
              <span className="league-wrap-avatar-sm">{photo ? <img src={photo} alt="" loading="lazy" /> : initials(card.name)}</span>
              <span><strong>{card.name}</strong><small>{label}{card.awards.length > 1 ? ` · ${card.awards.length} premi` : ''}</small></span>
              <b>{decimal(card.numbers.MV)}</b>
            </button>;
          })}</div>
        </div> : null}
        {page.kind === 'ceremony' ? <div className="league-wrap-section">
          <span className="player-wrap-kicker">CERIMONIA FINALE</span><h2>E il premio<br />va a…</h2>
          {wrap.ceremonyIntro ? <p className="league-wrap-line">{wrap.ceremonyIntro}</p> : null}
          <div className="league-wrap-ceremony">{ceremony.map((a) => <div key={a.id}><small>{a.title.toUpperCase()}</small><strong>{a.winners.map((w) => w.names.join(' & ')).join(', ')}</strong><b>{a.winners[0]?.valueLabel}</b></div>)}</div>
        </div> : null}
        {sheet ? <PlayerSheet card={sheet} data={data} wrap={wrap} onClose={() => setSheet(null)} /> : null}
      </main>
      <footer className="player-wrap-actions"><div className="player-wrap-navigation">
        <button type="button" onClick={() => go(-1)} disabled={active === 0}>Indietro</button>
        <span>{active + 1} / {pages.length}</span>
        <button type="button" onClick={() => go(1)} disabled={active === pages.length - 1}>Avanti →</button>
      </div></footer>
    </div>
  </div>;
}

