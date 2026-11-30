import { TeamBadge } from '@/components/site/TeamBadge';
import { useLeague } from '@/lib/league';
import { computeStandings } from '@/lib/standings';
import { cn } from '@/lib/utils';

const PODIUM = ['bg-primary text-primary-foreground', 'bg-primary/60 text-primary-foreground', 'bg-primary/30 text-foreground'];

interface StandingsTableProps {
  competitionId: number | null;
}

export function StandingsTable({ competitionId }: StandingsTableProps): React.ReactNode {
  const { matches, teamsById } = useLeague();
  const rows = computeStandings(matches, teamsById, competitionId);

  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
        N/A
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border bg-card">
      <table className="w-full min-w-[520px] text-sm">
        <thead>
          <tr className="border-b text-xs uppercase tracking-wider text-muted-foreground">
            <th className="px-4 py-3 text-left font-medium">#</th>
            <th className="px-4 py-3 text-left font-medium">Time</th>
            <th className="px-3 py-3 text-center font-medium">J</th>
            <th className="px-3 py-3 text-center font-medium">V</th>
            <th className="px-3 py-3 text-center font-medium">D</th>
            <th className="px-3 py-3 text-center font-medium">SG</th>
            <th className="px-4 py-3 text-right font-medium">Pts</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.team.id} className="border-b last:border-0 transition-colors hover:bg-accent/40">
              <td className="px-4 py-3">
                <span
                  className={cn(
                    'flex h-6 w-6 items-center justify-center rounded-md text-xs font-semibold',
                    PODIUM[index] ?? 'text-muted-foreground',
                  )}
                >
                  {index + 1}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <TeamBadge team={row.team} size="sm" />
                  <span className="font-medium">{row.team.name}</span>
                </div>
              </td>
              <td className="px-3 py-3 text-center text-muted-foreground">{row.played}</td>
              <td className="px-3 py-3 text-center text-muted-foreground">{row.wins}</td>
              <td className="px-3 py-3 text-center text-muted-foreground">{row.losses}</td>
              <td className="px-3 py-3 text-center text-muted-foreground">
                {row.diff > 0 ? `+${row.diff}` : row.diff}
              </td>
              <td className="px-4 py-3 text-right font-display text-xs">{row.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
