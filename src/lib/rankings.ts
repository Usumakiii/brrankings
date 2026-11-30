import type { Ranking } from '@/lib/types';

export const TEAMS_CATEGORY = 'TEAMS';
export const POSITION_CATEGORIES = ['CF', 'WINGER DEF', 'WINGERS', 'CM', 'GK'];

const CATEGORY_ORDER = [TEAMS_CATEGORY, ...POSITION_CATEGORIES];

export const CATEGORY_OPTIONS = CATEGORY_ORDER.map((value) => ({ value, label: value }));

export interface RankingGroup {
  category: string;
  rows: Ranking[];
}

export function categoryRank(category: string): number {
  const index = CATEGORY_ORDER.indexOf(category);
  return index === -1 ? CATEGORY_ORDER.length : index;
}

export function groupPositionRankings(rankings: Ranking[]): RankingGroup[] {
  const categories = [
    ...new Set(
      [...rankings]
        .filter((ranking) => ranking.category !== TEAMS_CATEGORY)
        .sort((a, b) => a.id - b.id)
        .map((ranking) => ranking.category),
    ),
  ].sort((a, b) => categoryRank(a) - categoryRank(b));

  return categories.map((category) => ({
    category,
    rows: rankings
      .filter((ranking) => ranking.category === category)
      .sort((a, b) => a.position - b.position),
  }));
}
