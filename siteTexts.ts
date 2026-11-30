export interface SiteTextDef {
  key: string;
  label: string;
  fallback: string;
  multiline?: boolean;
}

export interface SiteTextGroup {
  id: string;
  title: string;
  fields: SiteTextDef[];
}

export interface SiteTextPage {
  id: string;
  title: string;
  groups: SiteTextGroup[];
}

export const SITE_TEXT_PAGES: SiteTextPage[] = [
  {
    id: 'home',
    title: 'Home',
    groups: [
      {
        id: 'hero',
        title: 'Topo (Hero)',
        fields: [
          { key: 'hero_badge', label: 'Selo', fallback: 'N/A' },
          { key: 'hero_title', label: 'Título', fallback: 'N/A' },
          { key: 'hero_subtitle', label: 'Subtítulo', fallback: 'N/A', multiline: true },
          { key: 'hero_button_primary', label: 'Botão principal', fallback: 'Ver competições' },
          { key: 'hero_button_secondary', label: 'Botão secundário', fallback: 'Ver tops' },
        ],
      },
      {
        id: 'recent',
        title: 'Resultados recentes',
        fields: [
          { key: 'recent_eyebrow', label: 'Sobretítulo', fallback: 'Resultados' },
          { key: 'recent_title', label: 'Título', fallback: 'Resultados recentes' },
          { key: 'recent_description', label: 'Descrição', fallback: 'N/A', multiline: true },
        ],
      },
      {
        id: 'leaders',
        title: 'Líderes Top #1',
        fields: [
          { key: 'leaders_eyebrow', label: 'Sobretítulo', fallback: 'Destaques' },
          { key: 'leaders_title', label: 'Título', fallback: 'Líderes Top #1' },
          { key: 'leaders_description', label: 'Descrição', fallback: 'N/A', multiline: true },
        ],
      },
      {
        id: 'modules',
        title: 'Explore a liga',
        fields: [
          { key: 'modules_eyebrow', label: 'Sobretítulo', fallback: 'Ecossistema' },
          { key: 'modules_title', label: 'Título', fallback: 'Explore a liga' },
          { key: 'module_competitions', label: 'Card Competições', fallback: 'N/A', multiline: true },
          { key: 'module_tops', label: 'Card Tops', fallback: 'N/A', multiline: true },
          { key: 'module_rules', label: 'Card Regras', fallback: 'N/A', multiline: true },
        ],
      },
      {
        id: 'standings',
        title: 'Tabela de posições',
        fields: [
          { key: 'standings_eyebrow', label: 'Sobretítulo', fallback: 'Classificação' },
          { key: 'standings_title', label: 'Título', fallback: 'Tabela de posições' },
          { key: 'standings_description', label: 'Descrição', fallback: 'N/A', multiline: true },
        ],
      },
      {
        id: 'cta',
        title: 'Chamada final (CTA)',
        fields: [
          { key: 'cta_title', label: 'Título', fallback: 'N/A' },
          { key: 'cta_text', label: 'Texto', fallback: 'N/A', multiline: true },
          { key: 'cta_button_rules', label: 'Botão de regras', fallback: 'Ver regras' },
          { key: 'cta_button_discord', label: 'Botão do Discord', fallback: 'Entrar no Discord' },
        ],
      },
    ],
  },
  {
    id: 'tops',
    title: 'Tops',
    groups: [
      {
        id: 'tops-header',
        title: 'Cabeçalho da página',
        fields: [
          { key: 'tops_eyebrow', label: 'Sobretítulo', fallback: 'Rankings' },
          { key: 'tops_title', label: 'Título', fallback: 'BR TOPS' },
          {
            key: 'tops_description',
            label: 'Descrição',
            fallback: 'Os melhores Jogadores de cada posição',
            multiline: true,
          },
        ],
      },
      {
        id: 'tops-sections',
        title: 'Seções',
        fields: [
          { key: 'tops_teams_title', label: 'Título da seção de times', fallback: 'TOP TEAMS' },
          { key: 'tops_positions_title', label: 'Título da seção de posições', fallback: 'TOP POSIÇÕES S1' },
        ],
      },
    ],
  },
  {
    id: 'rules',
    title: 'Regras',
    groups: [
      {
        id: 'rules-header',
        title: 'Cabeçalho da página',
        fields: [
          { key: 'rules_eyebrow', label: 'Sobretítulo', fallback: 'Regulamento' },
          { key: 'rules_title', label: 'Título', fallback: 'Regras da liga' },
          {
            key: 'rules_description',
            label: 'Descrição',
            fallback: 'Leia com atenção antes de participar de qualquer competição.',
            multiline: true,
          },
          { key: 'rules_empty', label: 'Mensagem sem regras', fallback: 'Nenhuma regra publicada.' },
        ],
      },
      {
        id: 'rules-search',
        title: 'Busca e índice',
        fields: [
          { key: 'rules_index_title', label: 'Título do índice', fallback: 'Índice' },
          { key: 'rules_search_placeholder', label: 'Placeholder da busca', fallback: 'Buscar nas regras...' },
          { key: 'rules_search_empty', label: 'Mensagem sem resultados', fallback: 'Nenhuma regra encontrada.' },
        ],
      },
      {
        id: 'rules-footer',
        title: 'Rodapé da página',
        fields: [
          {
            key: 'rules_footer_text',
            label: 'Texto de dúvidas',
            fallback: 'Dúvidas sobre o regulamento? Fale com a organização.',
            multiline: true,
          },
          { key: 'rules_discord_button', label: 'Botão do Discord', fallback: 'Entrar no Discord' },
        ],
      },
    ],
  },
];

const FALLBACKS: Record<string, string> = Object.fromEntries(
  SITE_TEXT_PAGES.flatMap((page) =>
    page.groups.flatMap((group) => group.fields.map((field) => [field.key, field.fallback])),
  ),
);

export function siteText(settings: Record<string, string>, key: string): string {
  const value = (settings[key] ?? '').trim();
  return value === '' ? (FALLBACKS[key] ?? '') : value;
}
