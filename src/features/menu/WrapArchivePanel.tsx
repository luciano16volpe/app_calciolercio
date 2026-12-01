import { useMemo, useState } from 'react';
import { Sheet } from '../../app/Sheet';
import { useMyPlayerIn } from '../../app/useMyPlayerIn';
import { useLinkedPlayers } from '../../data/claims';
import { photoUrl, type LeagueData } from '../../data/queries';
import { leagueWrap } from '../../domain/leagueWrap';
import { hasScore } from '../../domain/matches';
import { playerWrap } from '../../domain/playerWrap';
import { todayRome } from '../../domain/profile';
import { seasonOf, type Season } from '../../domain/seasons';
import { normalizeTeam, playerKey } from '../../domain/stats';
import { wrapTheme } from '../../domain/wrapTheme';
import { LeagueWrapDialog } from '../leagueWrap/LeagueWrapDialog';
import { PlayerWrapDialog } from '../player/PlayerWrapDialog';
import { useSeasonScope } from './SeasonScope';

type Scope = 'player' | 'league';

export function WrapArchivePanel({ data, onClose }: { data: LeagueData; onClose: () => void }) {
  const me = useMyPlayerIn(data);
  const { seasons } = useSeasonScope(data);
  const today = todayRome();
  // Solo i giocatori collegati a un account hanno il Wrap e compaiono nel LEGA WRAPPED.
  const linked = useLinkedPlayers(data.league.id).data;
  const [scope, setScope] = useState<Scope>('player');
  const [playerId, setPlayerId] = useState<string>();
  const [seasonKey, setSeasonKey] = useState<string>();
  const archive = useMemo(() => {
    const bySeason = new Map<string, { matches: number; players: Map<string, number> }>();
    const playable = new Set(seasons.filter((season) => season.end < today).map((season) => season.key));
    const roster = data.dataset.players;
    for (const match of data.dataset.matches) {
      const key = seasonOf(match.date)?.key;
      if (!key || !playable.has(key) || !hasScore(match)) continue;
      let entry = bySeason.get(key);
      if (!entry) {
        entry = { matches: 0, players: new Map() };
        bySeason.set(key, entry);
      }
      entry.matches++;
      const participants = new Set([...normalizeTeam(match.teamA), ...normalizeTeam(match.teamB)]
        .map((player) => playerKey(roster, player.id, player.name).key));
      for (const id of participants) entry.players.set(id, (entry.players.get(id) ?? 0) + 1);
    }
    return bySeason;
  }, [data.dataset, seasons, today]);
  const participants = useMemo(() => {
    const ids = new Set([...archive.values()].flatMap((entry) => [...entry.players.keys()]));
    const accounts = new Set(linked ?? []);
    return data.dataset.players.filter((player) => ids.has(player.id) && accounts.has(player.id)).sort((a, b) => a.name.localeCompare(b.name, 'it'));
  }, [archive, data.dataset.players, linked]);
  const player = participants.find((candidate) => candidate.id === (playerId ?? me?.id));

  const personal = useMemo(() => scope === 'player' && seasonKey && player && archive.get(seasonKey)?.players.has(player.id)
    ? playerWrap(data.dataset, player, data.albo, today, data.aliases?.[player.id], seasonKey, linked)
    : null, [archive, data.albo, data.aliases, data.dataset, linked, player, scope, seasonKey, today]);
  const league = useMemo(() => scope === 'league' && seasonKey && linked && archive.has(seasonKey)
    ? leagueWrap(data.dataset, data.league.id, seasonKey, { rosterIds: data.rosterIds, today, linkedIds: linked })
    : null, [archive, data.dataset, data.league.id, data.rosterIds, linked, scope, seasonKey, today]);

  const showingSeason = !!(league || personal);
  const closeSeason = () => setSeasonKey(undefined);

  const visibleSeasons = seasons.flatMap((season) => {
    const entry = archive.get(season.key);
    const matches = scope === 'league' ? entry?.matches : player && entry?.players.get(player.id);
    return matches ? [{ season, matches }] : [];
  });
  const seasonRow = (season: Season, matches: number) => (
    <button className={`wrap-archive-season player-wrap-${wrapTheme(season.start)}`} type="button" key={season.key} onClick={() => setSeasonKey(season.key)}>
      <span><strong>{season.label}</strong><small>{matches} {matches === 1 ? 'partita giocata' : 'partite giocate'}</small></span>
      <span aria-hidden="true">›</span>
    </button>
  );

  return <>
    <div inert={showingSeason} aria-hidden={showingSeason || undefined}>
      <Sheet title="Wrap" id="sheet-wrap-archive" onClose={onClose}>
        <div className="wrap-archive">
          <div className="wrap-archive-scopes" role="group" aria-label="Tipo di Wrap">
            <button type="button" aria-pressed={scope === 'player'} onClick={() => { setScope('player'); closeSeason(); }}>Giocatore</button>
            <button type="button" aria-pressed={scope === 'league'} onClick={() => { setScope('league'); closeSeason(); }}>Lega</button>
          </div>
          {scope === 'player' && participants.length ? <label className="wrap-archive-player">
            <span>Giocatore</span>
            <select value={player?.id ?? ''} onChange={(event) => { setPlayerId(event.target.value); closeSeason(); }}>
              <option value="" disabled>Scegli un giocatore</option>
              {participants.map((candidate) => <option key={candidate.id} value={candidate.id}>
                {candidate.name}{candidate.id === me?.id ? ' (tu)' : ''}
              </option>)}
            </select>
          </label> : null}
          {visibleSeasons.length ? <div className="wrap-archive-list">{visibleSeasons.map(({ season, matches }) => seasonRow(season, matches))}</div>
            : <p className="wrap-archive-note">{scope === 'player' && participants.length && !player
              ? 'Scegli un giocatore per vedere le sue stagioni.'
              : 'Nessuna stagione conclusa con partite giocate.'}</p>}
        </div>
      </Sheet>
    </div>
    {personal && player ? <PlayerWrapDialog key={personal.start} playerId={player.id}
      name={player.name} photo={photoUrl(data.photos[player.id])} photos={data.photos}
      wrap={personal} textVersion={data.textVersion} onClose={closeSeason} /> : null}
    {league ? <LeagueWrapDialog key={league.season.key} wrap={league} data={data} onClose={closeSeason} /> : null}
  </>;
}
