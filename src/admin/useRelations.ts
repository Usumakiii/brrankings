import { useEffect, useState } from 'react';

import type { EntityDef, FieldOption } from '@/admin/config';
import { listRecords } from '@/lib/api';
import { jet } from '@/lib/jet';

export type RelationMap = Record<'team' | 'competition', FieldOption[]>;

const EMPTY: RelationMap = { team: [], competition: [] };

export function useRelations(entity: EntityDef): RelationMap {
  const [relations, setRelations] = useState<RelationMap>(EMPTY);

  useEffect(() => {
    const needed = [...new Set(entity.fields.flatMap((field) => (field.relation ? [field.relation] : [])))];
    if (needed.length === 0) return;
    let cancelled = false;

    void Promise.all(
      needed.map(async (collection) => {
        const records = await listRecords(jet, collection);
        const options = records.map((record) => ({
          value: String(record.data['id']),
          label: String(record.data['name'] ?? record.data['id']),
        }));
        return [collection, options] as const;
      }),
    ).then((entries) => {
      if (cancelled) return;
      setRelations((current) => ({ ...current, ...Object.fromEntries(entries) }));
    });

    return () => {
      cancelled = true;
    };
  }, [entity]);

  return relations;
}
