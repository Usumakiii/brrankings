import { ArrowRight, BookOpen, ListOrdered, Swords } from 'lucide-react';
import { Link } from 'react-router-dom';

import { MatchCard } from '@/components/site/MatchCard';
import { SectionTitle } from '@/components/site/SectionTitle';
import { StandingsTable } from '@/components/site/StandingsTable';
import { TeamBadge } from '@/components/site/TeamBadge';
import { Ticker } from '@/components/site/Ticker';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { isFilled, NOT_AVAILABLE } from '@/lib/format';
import { useLeague } from '@/lib/league';
import { siteText } from '@/lib/siteTexts';
import { finishedMatches } from '@/lib/standings';
import { toExternalUrl } from '@/lib/url';

const MODULES = [
  { to: '/competicoes', icon: Swords, title: 'Competições', setting: 'module_competitions' },
  { to: '/tops', icon: ListOrdered, title: 'Tops', setting: 'module_tops' },
  { to: '/regras', icon: BookOpen, title: 'Regras', setting: 'module_rules' },
];

export function HomePage(): React.ReactNode {
  const { matches, rankings, settings, teamsById } = useLeague();
  const recent = finishedMatches(matches).slice(0, 3);
  const leaders = rankings
    .filter((ranking) => ranking.position === 1 && ranking.category !== 'TEAMS')
    .sort((a, b) => a.id - b.id);
  const discordUrl = toExternalUrl(settings['discord_url']);
  const text = (key: string): string => siteText(settings, key);

  return (
    <main>
      <section className="relative overflow-hidden">
        <div className="hero-grid absolute inset-0" />
        <div className="hero-glow absolute inset-0" />
        <div className="container relative flex flex-col items-center gap-6 py-16 text-center sm:py-24">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary font-display text-lg text-primary-foreground shadow-lg shadow-primary/30">
            BR
          </span>
          <Badge variant="outline">{text('hero_badge')}</Badge>
          <h1 className="font-display text-3xl leading-tight sm:text-5xl">{text('hero_title')}</h1>
          <p className="max-w-xl text-base text-muted-foreground">{text('hero_subtitle')}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link to="/competicoes">{text('hero_button_primary')}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/tops">{text('hero_button_secondary')}</Link>
            </Button>
          </div>
        </div>
        <Ticker />
      </section>

      <section className="container py-14">
        <SectionTitle
          eyebrow={text('recent_eyebrow')}
          title={text('recent_title')}
          description={text('recent_description')}
        />
        {recent.length === 0 ? (
          <p className="text-sm text-muted-foreground">{NOT_AVAILABLE}</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recent.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        )}
      </section>

      <section className="container pb-14">
        <SectionTitle
          eyebrow={text('leaders_eyebrow')}
          title={text('leaders_title')}
          description={text('leaders_description')}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {leaders.map((leader) => (
            <div
              key={leader.id}
              className="rounded-2xl border bg-card p-5 transition-colors duration-200 hover:border-primary/40"
            >
              <p className="text-xs font-medium uppercase tracking-widest text-primary">{leader.category}</p>
              <div className="mt-4 flex items-center gap-3">
                <TeamBadge
                  team={leader.team_id === null ? undefined : teamsById.get(leader.team_id)}
                  size="sm"
                />
                <span className="truncate font-semibold">{leader.name}</span>
              </div>
              <p className="mt-4 text-xs uppercase tracking-wider text-muted-foreground">Style</p>
              <p className="font-display text-sm">{leader.style ?? NOT_AVAILABLE}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container pb-14">
        <SectionTitle eyebrow={text('modules_eyebrow')} title={text('modules_title')} />
        <div className="grid gap-4 md:grid-cols-3">
          {MODULES.map((module) => (
            <Link
              key={module.to}
              to={module.to}
              className="group rounded-2xl border bg-card p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40"
            >
              <module.icon className="h-6 w-6 text-primary" strokeWidth={1.5} />
              <h3 className="mt-4 font-display text-sm">{module.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{text(module.setting)}</p>
              <span className="mt-4 flex items-center gap-1 text-sm text-primary">
                Abrir
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container pb-14">
        <SectionTitle
          eyebrow={text('standings_eyebrow')}
          title={text('standings_title')}
          description={text('standings_description')}
        />
        <StandingsTable competitionId={null} />
      </section>

      <section className="container pb-20">
        <div className="relative overflow-hidden rounded-3xl border bg-card p-8 text-center sm:p-12">
          <div className="hero-glow absolute inset-0" />
          <div className="relative space-y-4">
            <h2 className="font-display text-xl sm:text-2xl">{text('cta_title')}</h2>
            <p className="mx-auto max-w-lg text-sm text-muted-foreground">{text('cta_text')}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild>
                <Link to="/regras">{text('cta_button_rules')}</Link>
              </Button>
              {isFilled(discordUrl) && (
                <Button asChild variant="outline">
                  <a href={discordUrl} target="_blank" rel="noreferrer">
                    {text('cta_button_discord')}
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
