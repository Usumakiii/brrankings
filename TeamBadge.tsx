import type { Team } from '@/lib/types';
import { cn } from '@/lib/utils';

interface TeamBadgeProps {
  team: Team | undefined;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZES = {
  sm: 'h-7 w-7 text-[9px]',
  md: 'h-10 w-10 text-[10px]',
  lg: 'h-14 w-14 text-xs',
};

export function TeamBadge({ team, size = 'md', className }: TeamBadgeProps): React.ReactNode {
  const base = cn(
    'flex shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-secondary font-display',
    SIZES[size],
    className,
  );

  if (team?.logo) {
    return (
      <span className={base}>
        <img src={team.logo} alt={team.name} className="h-full w-full object-cover" />
      </span>
    );
  }

  return <span className={base}>{(team?.tag ?? team?.name ?? 'N/A').slice(0, 3).toUpperCase()}</span>;
}
