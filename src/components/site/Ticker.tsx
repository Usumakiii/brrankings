import { Megaphone, Trophy } from 'lucide-react';

import { useLeague } from '@/lib/league';

interface TickerItem {
  key: string;
  text: string;
  kind: 'leader' | 'notice';
}

export function Ticker(): React.ReactNode {
  const { rankings, notices } = useLeague();

  const leaders: TickerItem[] = rankings
    .filter((ranking) => ranking.position === 1)
    .map((ranking) => ({
      key: `leader-${ranking.id}`,
      text: `Top #1 ${ranking.category}: ${ranking.name}${ranking.style ? ` · ${ranking.style}` : ''}`,
      kind: 'leader',
    }));

  const noticeItems: TickerItem[] = notices.map((notice) => ({
    key: `notice-${notice.id}`,
    text: notice.text,
    kind: 'notice',
  }));

  const items = [...noticeItems, ...leaders];
  if (items.length === 0) return null;

  const loop = [...items, ...items];

  return (
    <div className="overflow-hidden border-y bg-card/60 py-3">
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap hover:[animation-play-state:paused]">
        {loop.map((item, index) => (
          <span key={`${item.key}-${index}`} className="flex items-center gap-2 text-sm text-muted-foreground">
            {item.kind === 'leader' ? (
              <Trophy className="h-3.5 w-3.5 text-primary" />
            ) : (
              <Megaphone className="h-3.5 w-3.5 text-primary" />
            )}
            {item.text}
          </span>
        ))}
      </div>
    </div>
  );
}
