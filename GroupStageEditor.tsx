import { Loader2, Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/useToast';
import { getErrorMessage, listRecords } from '@/lib/api';
import { jet, RESOURCE_ID } from '@/lib/jet';
import type { GroupStanding, Team } from '@/lib/types';

interface GroupStageEditorProps {
  competitionId: number;
  competitionName: string;
  open: boolean;
  onClose: () => void;
}

interface DraftRow {
  uid: string;
  id: number | null;
  team_id: number;
  group_name: string;
  played: number;
  wins: number;
  losses: number;
  diff: number;
  points: number;
}

type NumericKey = 'played' | 'wins' | 'losses' | 'diff' | 'points';

const NUMERIC_COLUMNS: { key: NumericKey; label: string }[] = [
  { key: 'played', label: 'J' },
  { key: 'wins', label: 'V' },
  { key: 'losses', label: 'D' },
  { key: 'diff', label: 'SG' },
  { key: 'points', label: 'Pts' },
];

const DEFAULT_GROUP = 'Grupo A';

function toDraft(row: GroupStanding): DraftRow {
  return {
    uid: `db-${row.id}`,
    id: row.id,
    team_id: row.team_id ?? 0,
    group_name: row.group_name ?? DEFAULT_GROUP,
    played: row.played ?? 0,
    wins: row.wins ?? 0,
    losses: row.losses ?? 0,
    diff: row.diff ?? 0,
    points: row.points ?? 0,
  };
}

function toPayload(row: DraftRow, competitionId: number, sortOrder: number): Record<string, unknown> {
  return {
    competition_id: competitionId,
    team_id: row.team_id,
    group_name: row.group_name.trim() === '' ? DEFAULT_GROUP : row.group_name.trim(),
    played: row.played,
    wins: row.wins,
    losses: row.losses,
    diff: row.diff,
    points: row.points,
    sort_order: sortOrder,
  };
}

export function GroupStageEditor({
  competitionId,
  competitionName,
  open,
  onClose,
}: GroupStageEditorProps): React.ReactNode {
  const [rows, setRows] = useState<DraftRow[]>([]);
  const [removed, setRemoved] = useState<number[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newTeam, setNewTeam] = useState<string>('');
  const [newGroup, setNewGroup] = useState(DEFAULT_GROUP);
  const { toast } = useToast();

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setRemoved([]);
    setNewTeam('');
    void Promise.all([listRecords(jet, 'team'), listRecords(jet, 'group_standing')])
      .then(([teamRecords, standingRecords]) => {
        if (cancelled) return;
        setTeams(teamRecords.map((record) => record.data as unknown as Team));
        setRows(
          standingRecords
            .map((record) => record.data as unknown as GroupStanding)
            .filter((row) => row.competition_id === competitionId)
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
            .map(toDraft),
        );
      })
      .catch((error: unknown) => {
        toast({ title: 'Erro ao carregar', description: getErrorMessage(error), variant: 'destructive' });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, competitionId, toast]);

  const teamsById = useMemo(() => new Map(teams.map((team) => [team.id, team])), [teams]);
  const availableTeams = teams.filter((team) => !rows.some((row) => row.team_id === team.id));

  const addTeam = (): void => {
    const teamId = Number(newTeam);
    if (!newTeam || Number.isNaN(teamId)) return;
    setRows((current) => [
      ...current,
      {
        uid: `new-${Date.now()}-${teamId}`,
        id: null,
        team_id: teamId,
        group_name: newGroup.trim() === '' ? DEFAULT_GROUP : newGroup.trim(),
        played: 0,
        wins: 0,
        losses: 0,
        diff: 0,
        points: 0,
      },
    ]);
    setNewTeam('');
  };

  const updateRow = (uid: string, patch: Partial<DraftRow>): void => {
    setRows((current) => current.map((row) => (row.uid === uid ? { ...row, ...patch } : row)));
  };

  const removeRow = (row: DraftRow): void => {
    setRows((current) => current.filter((item) => item.uid !== row.uid));
    if (row.id !== null) setRemoved((current) => [...current, row.id as number]);
  };

  const save = async (): Promise<void> => {
    setSaving(true);
    try {
      const collection = jet.collection(RESOURCE_ID, 'group_standing');
      await Promise.all(removed.map((id) => collection.delete({ primaryKey: String(id), record: { data: { id } } })));
      await Promise.all(
        rows.map((row, index) => {
          const data = toPayload(row, competitionId, index);
          return row.id === null
            ? collection.create({ data })
            : collection.update({ primaryKey: String(row.id), data });
        }),
      );
      toast({ title: 'Tabela da fase de grupos salva' });
      onClose();
    } catch (error) {
      toast({ title: 'Erro ao salvar', description: getErrorMessage(error), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Fase de grupos · {competitionName}</DialogTitle>
          <DialogDescription>
            Adicione ou remova times e atualize J, V, D, SG e pontos de cada um.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center py-10 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 rounded-xl border bg-card p-3 sm:flex-row sm:items-end">
              <div className="flex-1 space-y-2">
                <Label>Time</Label>
                <Select value={newTeam === '' ? undefined : newTeam} onValueChange={setNewTeam}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecionar time" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableTeams.map((team) => (
                      <SelectItem key={team.id} value={String(team.id)}>
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 sm:w-40">
                <Label>Grupo</Label>
                <Input value={newGroup} onChange={(event) => setNewGroup(event.target.value)} />
              </div>
              <Button type="button" onClick={addTeam} disabled={newTeam === ''}>
                <Plus className="mr-2 h-4 w-4" />
                Adicionar
              </Button>
            </div>

            {rows.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Nenhum time na tabela ainda.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border">
                <table className="w-full min-w-[640px] text-sm">
                  <thead>
                    <tr className="border-b text-xs uppercase tracking-wider text-muted-foreground">
                      <th className="px-3 py-2 text-left font-medium">Time</th>
                      <th className="px-3 py-2 text-left font-medium">Grupo</th>
                      {NUMERIC_COLUMNS.map((column) => (
                        <th key={column.key} className="px-1 py-2 text-center font-medium">
                          {column.label}
                        </th>
                      ))}
                      <th className="px-2 py-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.uid} className="border-b last:border-0">
                        <td className="px-3 py-2 font-medium">{teamsById.get(row.team_id)?.name ?? row.team_id}</td>
                        <td className="px-3 py-2">
                          <Input
                            className="h-8 w-28"
                            value={row.group_name}
                            onChange={(event) => updateRow(row.uid, { group_name: event.target.value })}
                          />
                        </td>
                        {NUMERIC_COLUMNS.map((column) => (
                          <td key={column.key} className="px-1 py-2">
                            <Input
                              type="number"
                              className="h-8 w-16 text-center"
                              value={row[column.key]}
                              onChange={(event) =>
                                updateRow(row.uid, { [column.key]: Number(event.target.value) || 0 })
                              }
                            />
                          </td>
                        ))}
                        <td className="px-2 py-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Remover time"
                            onClick={() => removeRow(row)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={() => void save()} disabled={saving || loading}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Salvar tabela
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
