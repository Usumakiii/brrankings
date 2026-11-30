import { TeamBadge } from '@/components/site/TeamBadge';
import { useLeague } from '@/lib/league';
import type { GroupStanding } from '@/lib/types';
import { cn } from '@/lib/utils';

const PODIUM = ['bg-primary text-primary-foreground', 'bg-primary/60 text-primary-foreground', 'bg-primary/30 text-foreground'];
const DEFAULT_GROUP = 'Grupo A';

interface GroupStageTableProps {
  rows: GroupStanding[];
}

function byRanking(a: GroupStanding, b: GroupStanding): number {
  return (
    (b.points ?? 0) - (a.points ?? 0) ||
    (b.diff ?? 0) - (a.diff ?? 0) ||
    (a.sort_order ?? 0) - (b.sort_order ?? 0)
  );
}

export function GroupStageTable({ rows }: GroupStageTableProps): React.ReactNode {
  const { teamsById } = useLeague();
  const groups = [...new Set(rows.map((row) => row.group_name ?? DEFAULT_GROUP))].sort();

  return (
    <div className="space-y-4">
      {groups.map((group) => {
        const items = rows.filter((row) => (row.group_name ?? DEFAULT_GROUP) === group).sort(byRanking);
        return (
          <div key={group} className="overflow-x-auto rounded-2xl border bg-card">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="border-b text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3 text-left font-medium">{group}</th>
                  <th className="px-3 py-3 text-center font-medium">J</th>
                  <th className="px-3 py-3 text-center font-medium">V</th>
                  <th className="px-3 py-3 text-center font-medium">D</th>
                  <th className="px-3 py-3 text-center font-medium">SG</th>
                  <th className="px-4 py-3 text-right font-medium">Pts</th>
                </tr>
              </thead>
              <tbody>
                {items.map((row, index) => {
                  const team = row.team_id === null ? undefined : teamsById.get(row.team_id);
                  const diff = row.diff ?? 0;
                  return (
                    <tr key={row.id} className="border-b last:border-0 transition-colors hover:bg-accent/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              'flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-semibold',
                              PODIUM[index] ?? 'text-muted-foreground',
                            )}
                          >
                            {index + 1}
                          </span>
                          <TeamBadge team={team} size="sm" />
                          <span className="font-medium">{team?.name ?? 'N/A'}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-center text-muted-foreground">{row.played ?? 0}</td>
                      <td className="px-3 py-3 text-center text-muted-foreground">{row.wins ?? 0}</td>
                      <td className="px-3 py-3 text-center text-muted-foreground">{row.losses ?? 0}</td>
                      <td className="px-3 py-3 text-center text-muted-foreground">
                        {diff > 0 ? `+${diff}` : diff}
                      </td>
                      <td className="px-4 py-3 text-right font-display text-xs">{row.points ?? 0}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
