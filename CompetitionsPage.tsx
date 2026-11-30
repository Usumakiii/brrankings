import { CalendarDays } from 'lucide-react';
import { useMemo } from 'react';

import { GroupStageTable } from '@/components/site/GroupStageTable';
import { MatchCard } from '@/components/site/MatchCard';
import { SectionTitle } from '@/components/site/SectionTitle';
import { StandingsTable } from '@/components/site/StandingsTable';
import { Badge } from '@/components/ui/badge';
import { COMPETITION_STATUS_LABELS, formatDate } from '@/lib/format';
import { useLeague } from '@/lib/league';
import type { Competition, CompetitionStatus } from '@/lib/types';

const GROUPS: { status: CompetitionStatus; title: string }[] = [
  { status: 'ao_vivo', title: 'Ao vivo' },
  { status: 'proxima', title: 'Próximas' },
  { status: 'encerrada', title: 'Encerradas' },
  { status: 'na', title: 'N/A' },
];

function CompetitionSection({ competition }: { competition: Competition }): React.ReactNode {
  const { matches, groupStandings } = useLeague();
  const groupRows = groupStandings.filter((row) => row.competition_id === competition.id);
  const own = useMemo(
    () =>
      matches
        .filter((match) => match.competition_id === competition.id)
        .sort((a, b) => Date.parse(b.played_at ?? '') - Date.parse(a.played_at ?? '')),
    [matches, competition.id],
  );

  return (
    <article className="space-y-5 rounded-3xl border bg-card/40 p-4 sm:p-6">
      {competition.banner && (
        <img src={competition.banner} alt={competition.name} className="h-40 w-full rounded-2xl object-cover" />
      )}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="font-display text-base sm:text-lg">{competition.name}</h3>
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5" />
            {formatDate(competition.start_date)} — {formatDate(competition.end_date)}
            {competition.season && <span>· {competition.season}</span>}
          </p>
        </div>
        {competition.status && (
          <Badge variant={competition.status === 'ao_vivo' ? 'default' : 'secondary'}>
            {COMPETITION_STATUS_LABELS[competition.status]}
          </Badge>
        )}
      </div>
      {competition.description && (
        <p className="text-sm text-muted-foreground">{competition.description}</p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <h4 className="text-sm font-semibold">Partidas</h4>
          {own.length === 0 ? (
            <p className="text-sm text-muted-foreground">N/A</p>
          ) : (
            own.slice(0, 6).map((match) => (
              <MatchCard key={match.id} match={match} showCompetition={false} />
            ))
          )}
        </div>
        <div className="space-y-3">
          <h4 className="text-sm font-semibold">{groupRows.length > 0 ? 'Fase de grupos' : 'Tabela'}</h4>
          {groupRows.length > 0 ? (
            <GroupStageTable rows={groupRows} />
          ) : (
            <StandingsTable competitionId={competition.id} />
          )}
        </div>
      </div>
    </article>
  );
}

export function CompetitionsPage(): React.ReactNode {
  const { competitions } = useLeague();

  return (
    <main className="container py-12">
      <SectionTitle
        eyebrow="Circuito"
        title="Competições"
        description="Acompanhe campeonatos ativos, próximos e encerrados."
      />
      {competitions.length === 0 && <p className="text-sm text-muted-foreground">N/A</p>}
      <div className="space-y-10">
        {GROUPS.map((group) => {
          const items = competitions.filter((competition) => competition.status === group.status);
          if (items.length === 0) return null;
          return (
            <section key={group.status} className="space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                {group.title}
              </h2>
              {items.map((competition) => (
                <CompetitionSection key={competition.id} competition={competition} />
              ))}
            </section>
          );
        })}
      </div>
    </main>
  );
}
