export type CompetitionStatus = 'proxima' | 'ao_vivo' | 'encerrada' | 'na';
export type MatchStatus = 'agendada' | 'finalizada';

export interface Team {
  id: number;
  name: string;
  tag: string | null;
  logo: string | null;
  created_at: string | null;
  coach: string | null;
  assistant_coach: string | null;
}

export interface Competition {
  id: number;
  name: string;
  season: string | null;
  status: CompetitionStatus | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  banner: string | null;
}

export interface Match {
  id: number;
  competition_id: number | null;
  home_team_id: number | null;
  away_team_id: number | null;
  home_score: number | null;
  away_score: number | null;
  format: string | null;
  mvp: string | null;
  mvd: string | null;
  hm: string | null;
  is_ranked: boolean | null;
  played_at: string | null;
  status: MatchStatus | null;
}

export interface Ranking {
  id: number;
  category: string;
  position: number;
  name: string;
  team_id: number | null;
  style: string | null;
  coach: string | null;
  assistant_coach: string | null;
}

export interface GroupStanding {
  id: number;
  competition_id: number | null;
  team_id: number | null;
  group_name: string | null;
  played: number | null;
  wins: number | null;
  losses: number | null;
  diff: number | null;
  points: number | null;
  sort_order: number | null;
}

export interface Notice {
  id: number;
  text: string;
  type: 'aviso' | 'campeonato' | null;
  active: boolean | null;
  sort_order: number | null;
}

export interface Rule {
  id: number;
  title: string;
  content: string | null;
  sort_order: number | null;
  published: boolean | null;
  image: string | null;
  category: string | null;
}

export interface SiteSetting {
  id: number;
  key: string;
  value: string | null;
}

export interface LeagueData {
  teams: Team[];
  competitions: Competition[];
  matches: Match[];
  rankings: Ranking[];
  groupStandings: GroupStanding[];
  notices: Notice[];
  rules: Rule[];
  settings: Record<string, string>;
  teamsById: Map<number, Team>;
  competitionsById: Map<number, Competition>;
}
