import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import type { CompetitionStatus, MatchStatus } from '@/lib/types';

export const NOT_AVAILABLE = 'N/A';

function parse(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: string | null | undefined): string {
  const date = parse(value);
  return date ? format(date, 'dd MMM yyyy', { locale: ptBR }) : NOT_AVAILABLE;
}

export function formatDateTime(value: string | null | undefined): string {
  const date = parse(value);
  return date ? format(date, 'dd/MM/yyyy HH:mm', { locale: ptBR }) : NOT_AVAILABLE;
}

export const COMPETITION_STATUS_LABELS: Record<CompetitionStatus, string> = {
  proxima: 'Próxima',
  ao_vivo: 'Ao vivo',
  encerrada: 'Encerrada',
  na: NOT_AVAILABLE,
};

export const MATCH_STATUS_LABELS: Record<MatchStatus, string> = {
  agendada: 'Agendada',
  finalizada: 'Finalizada',
};

export function stripHtml(html: string | null | undefined): string {
  return (html ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function isFilled(value: string | null | undefined): value is string {
  const text = (value ?? '').trim();
  return text !== '' && text.toUpperCase() !== NOT_AVAILABLE;
}
