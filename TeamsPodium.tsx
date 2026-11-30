import { TeamBadge } from '@/components/site/TeamBadge';
import { useLeague } from '@/lib/league';
import type { Ranking } from '@/lib/types';
import { cn } from '@/lib/utils';

interface TeamsPodiumProps {
  rows: Ranking[];
}

function Coaches({ row }: { row: Ranking }): React.ReactNode {
  if (!row.coach && !row.assistant_coach) return null;
  return (
    <div className="mt-3 space-y-0.5 text-xs text-muted-foreground">
      {row.coach && (
        <p>
          Técnico: <span className="font-medium text-foreground">{row.coach}</span>
        </p>
      )}
      {row.assistant_coach && (
        <p>
          Sub Técnico: <span className="font-medium text-foreground">{row.assistant_coach}</span>
        </p>
      )}
    </div>
  );
}

function PodiumCard({ row, featured }: { row: Ranking; featured: boolean }): React.ReactNode {
  const { teams } = useLeague();
  const team = teams.find((item) => item.name.toLowerCase() === row.name.toLowerCase());

  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-3xl border bg-card p-6 text-center transition-colors duration-200',
        featured ? 'border-primary/60 py-10 shadow-lg shadow-primary/10 md:-mt-6' : 'hover:border-primary/40',
      )}
    >
      <span
        className={cn(
          'flex items-center justify-center rounded-2xl font-display',
          featured ? 'h-16 w-16 bg-primary text-xl text-primary-foreground' : 'h-12 w-12 border bg-secondary text-base',
        )}
      >
        #{row.position}
      </span>
      <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.25em] text-muted-foreground">
        {featured ? 'Top #1 oficial' : `Posição #${row.position}`}
      </p>
      <div className="mt-3 flex items-center gap-3">
        {team && <TeamBadge team={team} size="sm" />}
        <h3 className={cn('font-display uppercase', featured ? 'text-xl sm:text-2xl' : 'text-sm sm:text-base')}>
          {row.name}
        </h3>
      </div>
      <Coaches row={row} />
    </div>
  );
}

export function TeamsPodium({ rows }: TeamsPodiumProps): React.ReactNode {
  const [first, second, third, ...rest] = rows;

  return (
    <div className="space-y-6">
      <div className="grid items-center gap-4 md:grid-cols-3">
        {second && (
          <div className="md:order-1">
            <PodiumCard row={second} featured={false} />
          </div>
        )}
        {first && (
          <div className="order-first md:order-2">
            <PodiumCard row={first} featured />
          </div>
        )}
        {third && (
          <div className="md:order-3">
            <PodiumCard row={third} featured={false} />
          </div>
        )}
      </div>

      {rest.length > 0 && (
        <div className="overflow-hidden rounded-2xl border bg-card">
          {rest.map((row) => (
            <div
              key={row.id}
              className="flex items-center gap-4 border-b p-4 transition-colors last:border-0 hover:bg-accent/40"
            >
              <span className="w-10 text-center font-display text-sm text-muted-foreground">#{row.position}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold uppercase">{row.name}</p>
                <Coaches row={row} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
