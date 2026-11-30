import { Crown } from 'lucide-react';

import { TeamBadge } from '@/components/site/TeamBadge';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/lib/format';
import { useLeague } from '@/lib/league';
import type { Match } from '@/lib/types';
import { cn } from '@/lib/utils';

interface MatchCardProps {
  match: Match;
  showCompetition?: boolean;
}

export function MatchCard({ match, showCompetition = true }: MatchCardProps): React.ReactNode {
  const { teamsById, competitionsById } = useLeague();
  const home = match.home_team_id === null ? undefined : teamsById.get(match.home_team_id);
  const away = match.away_team_id === null ? undefined : teamsById.get(match.away_team_id);
  const competition =
    match.competition_id === null ? undefined : competitionsById.get(match.competition_id);
  const finished = match.status === 'finalizada';
  const homeScore = match.home_score ?? 0;
  const awayScore = match.away_score ?? 0;

  return (
    <div className="rounded-2xl border bg-card p-4 transition-colors duration-200 hover:border-primary/40 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="truncate">
          {showCompetition ? (competition?.name ?? '—') : formatDateTime(match.played_at)}
        </span>
        <div className="flex items-center gap-1.5">
          {match.is_ranked && <Badge>Ranked</Badge>}
          <Badge variant={finished ? 'secondary' : 'outline'}>{match.format ?? 'FT3'}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="flex flex-col items-center gap-2 text-center">
          <TeamBadge team={home} />
          <span className={cn('text-sm font-medium', finished && homeScore > awayScore && 'text-primary')}>
            {home?.name ?? '—'}
          </span>
        </div>
        <div className="font-display text-xl sm:text-2xl">
          {finished ? `${homeScore} × ${awayScore}` : 'VS'}
        </div>
        <div className="flex flex-col items-center gap-2 text-center">
          <TeamBadge team={away} />
          <span className={cn('text-sm font-medium', finished && awayScore > homeScore && 'text-primary')}>
            {away?.name ?? '—'}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
        <span>{showCompetition ? formatDateTime(match.played_at) : ''}</span>
        {finished && (
          <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
            {match.mvp && (
              <span className="flex items-center gap-1">
                <Crown className="h-3.5 w-3.5 text-primary" />
                MVP {match.mvp}
              </span>
            )}
            {match.mvd && <span>MVD {match.mvd}</span>}
            {match.hm && <span>HM {match.hm}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
