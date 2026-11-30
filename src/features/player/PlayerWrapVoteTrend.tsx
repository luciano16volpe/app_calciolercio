import { useState } from 'react';
import { formatDate } from '../../domain/format';
import type { WrapMatch } from '../../domain/playerWrap';

const voteText = (value: number | null) => value === null ? '—' : value.toFixed(1).replace('.', ',');
const resultText = { W: 'Vittoria', D: 'Pareggio', L: 'Sconfitta' };

export function PlayerWrapVoteTrend({ matches, titles }: { matches: WrapMatch[]; titles?: Record<string, string> }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = matches.find((match) => match.matchId === selectedId)
    ?? [...matches].reverse().find((match) => titles?.[match.matchId] || match.title)
    ?? matches[matches.length - 1];
  if (!selected) return null;
  const left = 20, right = 320, top = 15, bottom = 135;
  const maxValue = Math.max(10, ...matches.map((match) => Math.ceil(match.performance ?? 0)));
  const x = (index: number) => matches.length === 1 ? (left + right) / 2 : left + index * (right - left) / (matches.length - 1);
  const y = (vote: number) => bottom - (vote - 1) / (maxValue - 1) * (bottom - top);
  const line = (kind: 'vote' | 'editorVote' | 'performance') => matches.flatMap((match, index) => match[kind] === null ? [] : [`${x(index)},${y(match[kind])}`]).join(' ');
  const editorTitle = titles?.[selected.matchId];
  const selectedIndex = matches.findIndex((match) => match.matchId === selected.matchId);
  return <div className="player-wrap-trend">
    <span className="player-wrap-kicker">LE TUE PAGELLE</span>
    <h2>La stagione<br />in voti.</h2>
    <div className="player-wrap-trend-legend"><span>● Votanti</span><span>● Prestazione</span><span>● Editore</span></div>
    <div className="player-wrap-trend-chart" role="group" aria-label="Andamento dei voti partita per partita">
      <svg viewBox="0 0 340 155" preserveAspectRatio="none" role="img" aria-label="Grafico dei voti da 1 a 10">
        {[2, 4, 6, 8, 10, ...(maxValue > 10 ? [maxValue] : [])].map((vote) => <g key={vote}><line x1={left} x2={right} y1={y(vote)} y2={y(vote)} className="player-wrap-trend-grid"/><text x="2" y={y(vote) + 3}>{vote}</text></g>)}
        <polyline points={line('vote')} className="player-wrap-trend-line voters" />
        <polyline points={line('performance')} className="player-wrap-trend-line performance" />
        <polyline points={line('editorVote')} className="player-wrap-trend-line editor" />
        {matches.map((match, index) => <g key={match.matchId}>
          {match.vote !== null ? <circle cx={x(index)} cy={y(match.vote)} r={selectedIndex === index ? 6 : 4} className="player-wrap-trend-dot voters" /> : null}
          {match.performance !== null ? <circle cx={x(index)} cy={y(match.performance)} r={selectedIndex === index ? 5 : 3} className="player-wrap-trend-dot performance" /> : null}
          {match.editorVote !== null ? <circle cx={x(index)} cy={y(match.editorVote)} r={selectedIndex === index ? 5 : 3} className="player-wrap-trend-dot editor" /> : null}
        </g>)}
      </svg>
      <div className="player-wrap-trend-taps">{matches.map((match, index) => <button type="button" key={match.matchId}
        className={match.matchId === selected.matchId ? 'selected' : ''}
        style={{ left: `${x(index) / 340 * 100}%` }}
        aria-label={`Partita del ${formatDate(match.date)}: voto votanti ${voteText(match.vote)}, prestazione ${voteText(match.performance)}, voto editore ${voteText(match.editorVote)}`}
        aria-pressed={match.matchId === selected.matchId} onClick={() => setSelectedId(match.matchId)} />)}</div>
    </div>
    <div className="player-wrap-trend-detail">
      <div className="player-wrap-trend-date"><span>{formatDate(selected.date)}</span><b>{resultText[selected.result]}</b></div>
      <div className="player-wrap-trend-scores"><div><strong>{voteText(selected.vote)}</strong><small>VOTANTI</small></div><div><strong>{voteText(selected.performance)}</strong><small>PREST.</small></div><div><strong>{voteText(selected.editorVote)}</strong><small>EDITORE</small></div></div>
      <p>{selected.goals} gol · {selected.assist} assist · {selected.meta} mete</p>
      {selected.title ? <blockquote>Votanti · “{selected.title}”</blockquote> : null}
      {editorTitle ? <blockquote>Editore · “{editorTitle}”</blockquote> : null}
    </div>
    <div className="player-wrap-trend-step">Partita {selectedIndex + 1} di {matches.length}</div>
  </div>;
}
