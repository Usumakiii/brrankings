import {
  BookOpen,
  Medal,
  Megaphone,
  Settings,
  Shield,
  Swords,
  Trophy,
  Users,
  type LucideIcon,
} from 'lucide-react';

import { POSITION_CATEGORIES, TEAMS_CATEGORY } from '@/lib/rankings';

export type FieldType =
  | 'text'
  | 'textarea'
  | 'html'
  | 'number'
  | 'select'
  | 'boolean'
  | 'datetime'
  | 'image'
  | 'relation';

export interface FieldOption {
  value: string;
  label: string;
}

export type FormValues = Record<string, unknown>;

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: FieldOption[];
  relation?: 'team' | 'competition';
  hideInTable?: boolean;
  defaultValue?: unknown;
  visibleWhen?: (values: FormValues) => boolean;
}

export interface EntityDef {
  slug: string;
  collection: string;
  title: string;
  singular: string;
  icon: LucideIcon;
  fields: FieldDef[];
  orderBy?: string;
  desc?: boolean;
  filter?: (row: FormValues) => boolean;
  fixed?: FormValues;
  groupStage?: boolean;
}

const POSITION_OPTIONS: FieldOption[] = POSITION_CATEGORIES.map((value) => ({ value, label: value }));

export function isVisible(field: FieldDef, values: FormValues): boolean {
  return field.visibleWhen ? field.visibleWhen(values) : true;
}

const COMPETITION_STATUS: FieldOption[] = [
  { value: 'proxima', label: 'Próxima' },
  { value: 'ao_vivo', label: 'Ao vivo' },
  { value: 'encerrada', label: 'Encerrada' },
];

const MATCH_STATUS: FieldOption[] = [
  { value: 'agendada', label: 'Agendada' },
  { value: 'finalizada', label: 'Finalizada' },
];

const MATCH_FORMATS: FieldOption[] = [{ value: 'FT3', label: 'FT3' }];
const TEAMS_ONLY_FILTER = (row: FormValues): boolean => row['category'] === TEAMS_CATEGORY;
const POSITIONS_ONLY_FILTER = (row: FormValues): boolean => row['category'] !== TEAMS_CATEGORY;

const NOTICE_TYPES: FieldOption[] = [
  { value: 'aviso', label: 'Aviso' },
  { value: 'campeonato', label: 'Campeonato' },
];

export const ENTITIES: EntityDef[] = [
  {
    slug: 'times',
    collection: 'team',
    title: 'Times',
    singular: 'time',
    icon: Shield,
    orderBy: 'name',
    fields: [
      { key: 'name', label: 'Nome', type: 'text', required: true },
      { key: 'tag', label: 'Tag', type: 'text' },
      { key: 'coach', label: 'Técnico', type: 'text' },
      { key: 'assistant_coach', label: 'Sub Técnico', type: 'text' },
      { key: 'logo', label: 'Logo', type: 'image' },
    ],
  },
  {
    slug: 'competicoes',
    collection: 'competition',
    title: 'Competições',
    singular: 'competição',
    icon: Trophy,
    orderBy: 'start_date',
    desc: true,
    groupStage: true,
    fields: [
      { key: 'name', label: 'Nome', type: 'text', required: true },
      { key: 'season', label: 'Temporada', type: 'text' },
      { key: 'status', label: 'Status', type: 'select', options: COMPETITION_STATUS, required: true },
      { key: 'start_date', label: 'Início', type: 'datetime' },
      { key: 'end_date', label: 'Fim', type: 'datetime' },
      { key: 'description', label: 'Descrição', type: 'textarea', hideInTable: true },
      { key: 'banner', label: 'Banner', type: 'image', hideInTable: true },
    ],
  },
  {
    slug: 'partidas',
    collection: 'match',
    title: 'Partidas',
    singular: 'partida',
    icon: Swords,
    orderBy: 'played_at',
    desc: true,
    fields: [
      { key: 'competition_id', label: 'Competição', type: 'relation', relation: 'competition' },
      { key: 'is_ranked', label: 'Ranked', type: 'boolean', defaultValue: false },
      { key: 'home_team_id', label: 'Home', type: 'relation', relation: 'team', required: true },
      { key: 'away_team_id', label: 'Away', type: 'relation', relation: 'team', required: true },
      { key: 'home_score', label: 'Placar Home', type: 'number' },
      { key: 'away_score', label: 'Placar Away', type: 'number' },
      {
        key: 'format',
        label: 'Formato',
        type: 'select',
        options: MATCH_FORMATS,
        defaultValue: 'FT3',
        required: true,
        hideInTable: true,
      },
      { key: 'mvp', label: 'MVP', type: 'text', hideInTable: true },
      { key: 'mvd', label: 'MVD', type: 'text', hideInTable: true },
      { key: 'hm', label: 'HM', type: 'text', hideInTable: true },
      { key: 'played_at', label: 'Data e hora', type: 'datetime' },
      { key: 'status', label: 'Status', type: 'select', options: MATCH_STATUS, required: true },
    ],
  },
  {
    slug: 'tops-teams',
    collection: 'ranking',
    title: 'Tops · Teams',
    singular: 'top team',
    icon: Users,
    orderBy: 'position',
    filter: TEAMS_ONLY_FILTER,
    fixed: { category: TEAMS_CATEGORY },
    fields: [
      { key: 'position', label: 'Posição', type: 'number', required: true },
      { key: 'name', label: 'Nome', type: 'text', required: true },
      { key: 'coach', label: 'Técnico', type: 'text' },
      { key: 'assistant_coach', label: 'Sub Técnico', type: 'text' },
    ],
  },
  {
    slug: 'tops-posicoes',
    collection: 'ranking',
    title: 'Tops · Posições',
    singular: 'top de posição',
    icon: Medal,
    orderBy: 'id',
    filter: POSITIONS_ONLY_FILTER,
    fields: [
      { key: 'category', label: 'Posição (categoria)', type: 'select', options: POSITION_OPTIONS, required: true },
      { key: 'position', label: 'Posição no ranking', type: 'number', required: true },
      { key: 'name', label: 'Nome', type: 'text', required: true },
      { key: 'team_id', label: 'Time', type: 'relation', relation: 'team' },
      { key: 'style', label: 'Style', type: 'text' },
    ],
  },
  {
    slug: 'regras',
    collection: 'rule',
    title: 'Regras',
    singular: 'regra',
    icon: BookOpen,
    orderBy: 'sort_order',
    fields: [
      { key: 'title', label: 'Título', type: 'text', required: true },
      { key: 'image', label: 'Imagem do título (mini foto do personagem)', type: 'image' },
      { key: 'category', label: 'Categoria do índice', type: 'text', hideInTable: true },
      { key: 'content', label: 'Conteúdo (HTML)', type: 'html' },
      { key: 'sort_order', label: 'Ordem', type: 'number' },
      { key: 'published', label: 'Publicada', type: 'boolean' },
    ],
  },
  {
    slug: 'avisos',
    collection: 'notice',
    title: 'Avisos',
    singular: 'aviso',
    icon: Megaphone,
    orderBy: 'sort_order',
    fields: [
      { key: 'text', label: 'Texto', type: 'textarea', required: true },
      { key: 'type', label: 'Tipo', type: 'select', options: NOTICE_TYPES },
      { key: 'sort_order', label: 'Ordem', type: 'number' },
      { key: 'active', label: 'Ativo', type: 'boolean' },
    ],
  },
  {
    slug: 'configuracoes',
    collection: 'site_setting',
    title: 'Configurações',
    singular: 'configuração',
    icon: Settings,
    orderBy: 'key',
    fields: [
      { key: 'key', label: 'Chave', type: 'text', required: true },
      { key: 'value', label: 'Valor', type: 'textarea' },
    ],
  },
];

export function findEntity(slug: string | undefined): EntityDef | undefined {
  return ENTITIES.find((entity) => entity.slug === slug);
}
