import { Medal, Users } from 'lucide-react';
import { useMemo, useState } from 'react';

import { SectionTitle } from '@/components/site/SectionTitle';
import { TeamBadge } from '@/components/site/TeamBadge';
import { TeamsPodium } from '@/components/site/TeamsPodium';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLeague } from '@/lib/league';
import { siteText } from '@/lib/siteTexts';
import { cn } from '@/lib/utils';

const TEAMS_CATEGORY = 'TEAMS';
const PODIUM = ['text-primary', 'text-foreground', 'text-muted-foreground'];

type TopView = 'teams' | 'players';

interface ViewButtonProps {
  active: boolean;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onClick: () => void;
}

function ViewButton({ active, icon, title, subtitle, onClick }: ViewButtonProps): React.ReactNode {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-200',
        active ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:border-primary/40',
      )}
    >
      <span
        className={cn(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border',
          active ? 'border-primary-foreground/30 bg-primary-foreground/15' : 'bg-secondary',
        )}
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block font-display text-xs uppercase tracking-wider">{title}</span>
        <span className={cn('block truncate text-xs', active ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
          {subtitle}
        </span>
      </span>
    </button>
  );
}

export function TopsPage(): React.ReactNode {
  const { rankings, teamsById, settings } = useLeague();
  const [view, setView] = useState<TopView>('teams');
  const [selected, setSelected] = useState<string | null>(null);
  const text = (key: string): string => siteText(settings, key);

  const teamRows = useMemo(
    () => rankings.filter((ranking) => ranking.category === TEAMS_CATEGORY).sort((a, b) => a.position - b.position),
    [rankings],
  );
  const categories = useMemo(
    () => [
      ...new Set(
        [...rankings]
          .filter((ranking) => ranking.category !== TEAMS_CATEGORY)
          .sort((a, b) => a.id - b.id)
          .map((ranking) => ranking.category),
      ),
    ],
    [rankings],
  );
  const active = selected ?? categories[0] ?? null;
  const playerRows = rankings
    .filter((ranking) => ranking.category === active)
    .sort((a, b) => a.position - b.position);

  return (
    <main className="container py-12">
      <SectionTitle
        eyebrow={text('tops_eyebrow')}
        title={text('tops_title')}
        description={text('tops_description')}
      />

      <div className="grid gap-3 md:grid-cols-2">
        <ViewButton
          active={view === 'teams'}
          icon={<Users className="h-5 w-5" strokeWidth={1.5} />}
          title={text('tops_teams_title')}
          subtitle={`Melhores clubes • Top ${teamRows.length}`}
          onClick={() => setView('teams')}
        />
        <ViewButton
          active={view === 'players'}
          icon={<Medal className="h-5 w-5" strokeWidth={1.5} />}
          title={text('tops_positions_title')}
          subtitle={`${categories.length} categorias • ${categories.join(', ')}`}
          onClick={() => setView('players')}
        />
      </div>

      {view === 'teams' && (
        <section className="mt-8 space-y-6">
          <div className="flex items-center justify-between gap-3 rounded-2xl border bg-card px-5 py-3 text-xs">
            <span className="flex items-center gap-2 font-display uppercase tracking-wider">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Top Teams — Classificação geral
            </span>
            <span className="text-muted-foreground">Posições: Top {teamRows.length}</span>
          </div>
          {teamRows.length === 0 ? (
            <p className="text-sm text-muted-foreground">N/A</p>
          ) : (
            <TeamsPodium rows={teamRows} />
          )}
        </section>
      )}

      {view === 'players' && (
        <section className="mt-8">
          {categories.length === 0 ? (
            <p className="text-sm text-muted-foreground">N/A</p>
          ) : (
            <>
              <Tabs value={active ?? undefined} onValueChange={setSelected}>
                <div className="overflow-x-auto pb-2">
                  <TabsList>
                    {categories.map((category) => (
                      <TabsTrigger key={category} value={category}>
                        {category}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>
              </Tabs>

              <div className="mt-6 overflow-hidden rounded-2xl border bg-card">
                {playerRows.map((row, index) => {
                  const team = row.team_id === null ? undefined : teamsById.get(row.team_id);
                  return (
                    <div
                      key={row.id}
                      className="flex items-center gap-4 border-b p-4 transition-colors last:border-0 hover:bg-accent/40"
                    >
                      <span className={cn('w-8 text-center font-display text-sm', PODIUM[index] ?? 'text-muted-foreground')}>
                        {row.position}
                      </span>
                      <TeamBadge team={team} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{row.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{team?.name ?? 'N/A'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs uppercase tracking-wider text-muted-foreground">Style</p>
                        <p className="font-display text-sm">{row.style ?? 'N/A'}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>
      )}
    </main>
  );
}
