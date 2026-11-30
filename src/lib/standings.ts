import type { Match, Team } from '@/lib/types';

export interface StandingRow {
  team: Team;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  diff: number;
  points: number;
}

const WIN_POINTS = 3;
const DRAW_POINTS = 1;

function emptyRow(team: Team): StandingRow {
  return {
    team,
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    diff: 0,
    points: 0,
  };
}

function applyResult(row: StandingRow, scored: number, conceded: number): void {
  row.played += 1;
  row.goalsFor += scored;
  row.goalsAgainst += conceded;
  row.diff = row.goalsFor - row.goalsAgainst;
  if (scored > conceded) {
    row.wins += 1;
    row.points += WIN_POINTS;
    return;
  }
  if (scored === conceded) {
    row.draws += 1;
    row.points += DRAW_POINTS;
    return;
  }
  row.losses += 1;
}

export function computeStandings(
  matches: Match[],
  teamsById: Map<number, Team>,
  competitionId: number | null,
): StandingRow[] {
  const rows = new Map<number, StandingRow>();

  const getRow = (teamId: number): StandingRow | null => {
    const team = teamsById.get(teamId);
    if (!team) return null;
    const existing = rows.get(teamId);
    if (existing) return existing;
    const created = emptyRow(team);
    rows.set(teamId, created);
    return created;
  };

  matches
    .filter((match) => match.status === 'finalizada')
    .filter((match) => competitionId === null || match.competition_id === competitionId)
    .forEach((match) => {
      if (match.home_team_id === null || match.away_team_id === null) return;
      const home = getRow(match.home_team_id);
      const away = getRow(match.away_team_id);
      if (!home || !away) return;
      const homeScore = match.home_score ?? 0;
      const awayScore = match.away_score ?? 0;
      applyResult(home, homeScore, awayScore);
      applyResult(away, awayScore, homeScore);
    });

  return [...rows.values()].sort(
    (a, b) => b.points - a.points || b.diff - a.diff || b.goalsFor - a.goalsFor,
  );
}

export function finishedMatches(matches: Match[]): Match[] {
  return matches
    .filter((match) => match.status === 'finalizada')
    .sort((a, b) => Date.parse(b.played_at ?? '') - Date.parse(a.played_at ?? ''));
}
