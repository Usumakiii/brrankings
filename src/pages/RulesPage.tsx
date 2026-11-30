import { BookOpen, ChevronRight, MessageCircle, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

import { SectionTitle } from '@/components/site/SectionTitle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { isFilled, stripHtml } from '@/lib/format';
import { renderRuleContent } from '@/lib/html';
import { useLeague } from '@/lib/league';
import { siteText } from '@/lib/siteTexts';
import type { Rule } from '@/lib/types';
import { toExternalUrl } from '@/lib/url';
import { cn } from '@/lib/utils';

const DEFAULT_CATEGORY = 'Geral';
const ALL = '__all__';

function categoryOf(rule: Rule): string {
  const value = (rule.category ?? '').trim();
  return value === '' ? DEFAULT_CATEGORY : value;
}

function matchesQuery(rule: Rule, query: string): boolean {
  if (query === '') return true;
  const haystack = `${rule.title} ${stripHtml(rule.content)} ${categoryOf(rule)}`.toLowerCase();
  return haystack.includes(query);
}

export function RulesPage(): React.ReactNode {
  const { rules, settings } = useLeague();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>(ALL);
  const discordUrl = toExternalUrl(settings['discord_url']);
  const text = (key: string): string => siteText(settings, key);

  const numbered = useMemo(() => rules.map((rule, index) => ({ rule, number: index + 1 })), [rules]);
  const categories = useMemo(() => [...new Set(rules.map(categoryOf))], [rules]);
  const counts = useMemo(
    () => new Map(categories.map((name) => [name, rules.filter((rule) => categoryOf(rule) === name).length])),
    [categories, rules],
  );

  const query = search.trim().toLowerCase();
  const visible = numbered.filter(
    ({ rule }) => (category === ALL || categoryOf(rule) === category) && matchesQuery(rule, query),
  );
  const indexGroups = categories
    .map((name) => ({ name, items: visible.filter(({ rule }) => categoryOf(rule) === name) }))
    .filter((group) => group.items.length > 0);

  const goTo = (id: number): void => {
    document.getElementById(`rule-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="container max-w-6xl py-12">
      <SectionTitle
        eyebrow={text('rules_eyebrow')}
        title={text('rules_title')}
        description={text('rules_description')}
      />

      <div className="mb-6 space-y-4 rounded-2xl border bg-card p-4 sm:p-5">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          Explorador e buscador de regras
        </p>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={text('rules_search_placeholder')}
            className="h-11 pl-10"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="shrink-0 text-xs text-muted-foreground">Filtrar:</span>
          {[ALL, ...categories].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setCategory(name)}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-150',
                category === name
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:border-primary/40 hover:text-foreground',
              )}
            >
              {name === ALL ? `Todos (${rules.length})` : `${name} (${counts.get(name) ?? 0})`}
            </button>
          ))}
        </div>
      </div>

      {rules.length === 0 && <p className="text-sm text-muted-foreground">{text('rules_empty')}</p>}

      {rules.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border bg-card p-4">
              <div className="mb-4 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 font-display text-xs uppercase tracking-wider">
                  <BookOpen className="h-4 w-4 text-primary" strokeWidth={1.5} />
                  {text('rules_index_title')}
                </span>
                <span className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium">
                  {rules.length} artigos
                </span>
              </div>
              <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-1">
                {indexGroups.length === 0 && (
                  <p className="text-xs text-muted-foreground">{text('rules_search_empty')}</p>
                )}
                {indexGroups.map((group) => (
                  <div key={group.name} className="rounded-xl border">
                    <div className="flex items-center justify-between border-b px-3 py-2 text-[10px] font-semibold uppercase tracking-wider">
                      <span className="truncate">{group.name}</span>
                      <span className="text-muted-foreground">{group.items.length}</span>
                    </div>
                    <ul className="p-1">
                      {group.items.map(({ rule, number }) => (
                        <li key={rule.id}>
                          <button
                            type="button"
                            onClick={() => goTo(rule.id)}
                            className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
                          >
                            <span className="truncate">
                              {number}. {rule.title}
                            </span>
                            <ChevronRight className="h-3 w-3 shrink-0" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          <div className="min-w-0 space-y-4">
            {visible.length === 0 && (
              <p className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
                {text('rules_search_empty')}
              </p>
            )}
            {visible.map(({ rule, number }) => (
              <section
                key={rule.id}
                id={`rule-${rule.id}`}
                className="scroll-mt-24 rounded-2xl border bg-card p-5 sm:p-6"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded-full border px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                    {categoryOf(rule)}
                  </span>
                  <span className="text-xs text-muted-foreground">#{number}</span>
                </div>
                <h3 className="mb-3 flex items-center gap-3 border-b pb-3 font-display text-sm sm:text-base">
                  {rule.image && (
                    <img
                      src={rule.image}
                      alt=""
                      className="h-10 w-10 shrink-0 rounded-xl border object-cover"
                    />
                  )}
                  <span>{rule.title}</span>
                </h3>
                <div
                  className="rule-content"
                  dangerouslySetInnerHTML={{ __html: renderRuleContent(rule.content ?? '') }}
                />
              </section>
            ))}
          </div>
        </div>
      )}

      {isFilled(discordUrl) && (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border bg-card p-6 text-center">
          <p className="text-sm text-muted-foreground">{text('rules_footer_text')}</p>
          <Button asChild>
            <a href={discordUrl} target="_blank" rel="noreferrer">
              <MessageCircle className="mr-2 h-4 w-4" />
              {text('rules_discord_button')}
            </a>
          </Button>
        </div>
      )}
    </main>
  );
}
