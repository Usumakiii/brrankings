import { ListOrdered, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

import { isVisible, type EntityDef, type FieldDef } from '@/admin/config';
import { FieldInput, type FormValues } from '@/admin/FieldInput';
import { GroupStageEditor } from '@/admin/GroupStageEditor';
import { useRelations, type RelationMap } from '@/admin/useRelations';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/useToast';
import { getErrorMessage } from '@/lib/api';
import { formatDateTime, stripHtml } from '@/lib/format';
import { jet, RESOURCE_ID } from '@/lib/jet';

interface ResourceManagerProps {
  entity: EntityDef;
}

interface EditorState {
  mode: 'create' | 'edit';
  values: FormValues;
  id: string | null;
}

function renderCell(field: FieldDef, value: unknown, relations: RelationMap): React.ReactNode {
  if (value === null || value === undefined || value === '') {
    return <span className="text-muted-foreground">—</span>;
  }
  switch (field.type) {
    case 'boolean':
      return <Badge variant={value === true ? 'default' : 'secondary'}>{value === true ? 'Sim' : 'Não'}</Badge>;
    case 'datetime':
      return formatDateTime(String(value));
    case 'image':
      return <img src={String(value)} alt="" className="h-8 w-8 rounded-lg border object-cover" />;
    case 'select':
      return (
        <Badge variant="secondary">
          {field.options?.find((option) => option.value === value)?.label ?? String(value)}
        </Badge>
      );
    case 'relation':
      return (
        relations[field.relation ?? 'team'].find((option) => option.value === String(value))?.label ??
        String(value)
      );
    case 'html':
    case 'textarea':
      return <span className="line-clamp-2 max-w-xs">{stripHtml(String(value))}</span>;
    default:
      return String(value);
  }
}

function buildPayload(entity: EntityDef, values: FormValues): FormValues {
  const payload = Object.fromEntries(
    entity.fields.map((field) => {
      if (!isVisible(field, values)) return [field.key, null];
      const value = values[field.key];
      if (field.type === 'boolean') return [field.key, value === true];
      return [field.key, value === '' || value === undefined ? null : value];
    }),
  );
  return { ...payload, ...entity.fixed };
}

function missingRequired(entity: EntityDef, values: FormValues): string | null {
  const missing = entity.fields.find(
    (field) =>
      field.required &&
      isVisible(field, values) &&
      (values[field.key] === null || values[field.key] === undefined || values[field.key] === ''),
  );
  return missing?.label ?? null;
}

function defaultValues(entity: EntityDef): FormValues {
  return Object.fromEntries(
    entity.fields.flatMap((field) => {
      if (field.defaultValue !== undefined) return [[field.key, field.defaultValue]];
      if (field.type === 'boolean') return [[field.key, true]];
      return [];
    }),
  );
}

export function ResourceManager({ entity }: ResourceManagerProps): React.ReactNode {
  const [rows, setRows] = useState<FormValues[]>([]);
  const [loading, setLoading] = useState(true);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<FormValues | null>(null);
  const [groupStageFor, setGroupStageFor] = useState<FormValues | null>(null);
  const relations = useRelations(entity);
  const { toast } = useToast();

  const collection = jet.collection(RESOURCE_ID, entity.collection);

  const load = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const response = await jet.collection(RESOURCE_ID, entity.collection).list({
        pagination: { page: 1, perPage: 500 },
        orderBy: entity.orderBy ? { field: entity.orderBy, desc: entity.desc ?? false } : { field: 'id' },
      });
      const data = response.results.map((record) => record.data as FormValues);
      setRows(entity.filter ? data.filter(entity.filter) : data);
    } catch (error) {
      toast({ title: 'Erro ao carregar', description: getErrorMessage(error), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [entity, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async (): Promise<void> => {
    if (!editor) return;
    const missing = missingRequired(entity, editor.values);
    if (missing) {
      toast({ title: 'Campo obrigatório', description: `Preencha "${missing}".`, variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      const data = buildPayload(entity, editor.values);
      if (editor.mode === 'create') {
        await collection.create({ data });
      } else if (editor.id) {
        await collection.update({ primaryKey: editor.id, data });
      }
      toast({ title: 'Salvo com sucesso' });
      setEditor(null);
      await load();
    } catch (error) {
      toast({ title: 'Erro ao salvar', description: getErrorMessage(error), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (): Promise<void> => {
    if (!deleting) return;
    setSaving(true);
    try {
      await collection.delete({ primaryKey: String(deleting['id']), record: { data: deleting } });
      toast({ title: 'Registro excluído' });
      setDeleting(null);
      await load();
    } catch (error) {
      toast({ title: 'Erro ao excluir', description: getErrorMessage(error), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const columns = entity.fields.filter((field) => !field.hideInTable);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-lg">{entity.title}</h1>
          <p className="text-sm text-muted-foreground">{rows.length} registro(s)</p>
        </div>
        <Button onClick={() => setEditor({ mode: 'create', values: defaultValues(entity), id: null })}>
          <Plus className="mr-2 h-4 w-4" />
          Novo {entity.singular}
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b text-xs uppercase tracking-wider text-muted-foreground">
              {columns.map((field) => (
                <th key={field.key} className="px-4 py-3 text-left font-medium">
                  {field.label}
                </th>
              ))}
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-10 text-center text-muted-foreground">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                </td>
              </tr>
            )}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-10 text-center text-muted-foreground">
                  Nenhum registro ainda.
                </td>
              </tr>
            )}
            {!loading &&
              rows.map((row) => (
                <tr key={String(row['id'])} className="border-b last:border-0 hover:bg-accent/40">
                  {columns.map((field) => (
                    <td key={field.key} className="px-4 py-3">
                      {renderCell(field, row[field.key], relations)}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      {entity.groupStage && (
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label="Tabela da fase de grupos"
                          onClick={() => setGroupStageFor(row)}
                        >
                          <ListOrdered className="mr-2 h-4 w-4" />
                          <span className="hidden sm:inline">Fase de grupos</span>
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Editar"
                        onClick={() => setEditor({ mode: 'edit', values: { ...row }, id: String(row['id']) })}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label="Excluir" onClick={() => setDeleting(row)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <Dialog open={editor !== null} onOpenChange={(open) => !open && setEditor(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editor?.mode === 'create' ? `Novo ${entity.singular}` : `Editar ${entity.singular}`}
            </DialogTitle>
            <DialogDescription>Preencha os campos e salve para atualizar o site público.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {editor &&
              entity.fields
                .filter((field) => isVisible(field, editor.values))
                .map((field) => (
                  <div key={field.key} className="space-y-2">
                    <Label>
                      {field.label}
                      {field.required && <span className="text-destructive"> *</span>}
                    </Label>
                    <FieldInput
                      field={field}
                      value={editor.values[field.key]}
                      relationOptions={field.relation ? relations[field.relation] : []}
                      onChange={(value) =>
                        setEditor((current) =>
                          current ? { ...current, values: { ...current.values, [field.key]: value } } : current,
                        )
                      }
                    />
                  </div>
                ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditor(null)}>
              Cancelar
            </Button>
            <Button onClick={() => void save()} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {entity.groupStage && groupStageFor && (
        <GroupStageEditor
          competitionId={Number(groupStageFor['id'])}
          competitionName={String(groupStageFor['name'] ?? '')}
          open
          onClose={() => setGroupStageFor(null)}
        />
      )}

      <Dialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Excluir {entity.singular}?</DialogTitle>
            <DialogDescription>Esta ação não pode ser desfeita.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={() => void remove()} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
