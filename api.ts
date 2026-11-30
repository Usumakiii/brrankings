import type { CollectionRecord, Jet } from '@jet-admin/jet-sdk';

import { publicJet, RESOURCE_ID } from '@/lib/jet';
import type {
  Competition,
  GroupStanding,
  LeagueData,
  Match,
  Notice,
  Ranking,
  Rule,
  SiteSetting,
  Team,
} from '@/lib/types';

const PAGE_SIZE = 1000;

export async function listRecords(client: Jet, collection: string): Promise<CollectionRecord[]> {
  const response = await client.collection(RESOURCE_ID, collection).list({
    pagination: { page: 1, perPage: PAGE_SIZE },
  });
  return response.results;
}

async function listData<T>(client: Jet, collection: string): Promise<T[]> {
  const records = await listRecords(client, collection);
  return records.map((record) => record.data as unknown as T);
}

function bySortOrder(a: { sort_order: number | null }, b: { sort_order: number | null }): number {
  return (a.sort_order ?? 0) - (b.sort_order ?? 0);
}

export async function loadLeagueData(): Promise<LeagueData> {
  const [teams, competitions, matches, rankings, groupStandings, notices, rules, settings] =
    await Promise.all([
      listData<Team>(publicJet, 'team'),
      listData<Competition>(publicJet, 'competition'),
      listData<Match>(publicJet, 'match'),
      listData<Ranking>(publicJet, 'ranking'),
      listData<GroupStanding>(publicJet, 'group_standing'),
      listData<Notice>(publicJet, 'notice'),
      listData<Rule>(publicJet, 'rule'),
      listData<SiteSetting>(publicJet, 'site_setting'),
    ]);

  return {
    teams,
    competitions,
    matches,
    rankings,
    groupStandings,
    notices: notices.filter((notice) => notice.active).sort(bySortOrder),
    rules: rules.filter((rule) => rule.published).sort(bySortOrder),
    settings: Object.fromEntries(settings.map((setting) => [setting.key, setting.value ?? ''])),
    teamsById: new Map(teams.map((team) => [team.id, team])),
    competitionsById: new Map(competitions.map((competition) => [competition.id, competition])),
  };
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'Algo deu errado. Tente novamente.';
}
