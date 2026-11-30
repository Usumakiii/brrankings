import { Loader2, Save } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/useToast';
import { getErrorMessage, listRecords } from '@/lib/api';
import { jet, RESOURCE_ID } from '@/lib/jet';
import { SITE_TEXT_PAGES, type SiteTextDef } from '@/lib/siteTexts';

const COLLECTION = 'site_setting';

interface StoredSetting {
  id: string;
  value: string;
}

function allFields(): SiteTextDef[] {
  return SITE_TEXT_PAGES.flatMap((page) => page.groups.flatMap((group) => group.fields));
}

export function SiteTextsEditor(): React.ReactNode {
  const [stored, setStored] = useState<Record<string, StoredSetting>>({});
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const load = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const records = await listRecords(jet, COLLECTION);
      const next: Record<string, StoredSetting> = {};
      records.forEach((record) => {
        const key = String(record.data['key'] ?? '');
        if (key) next[key] = { id: String(record.data['id']), value: String(record.data['value'] ?? '') };
      });
      setStored(next);
      setValues(Object.fromEntries(allFields().map((field) => [field.key, next[field.key]?.value ?? ''])));
    } catch (error) {
      toast({ title: 'Erro ao carregar', description: getErrorMessage(error), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const changed = useMemo(
    () => allFields().filter((field) => (values[field.key] ?? '') !== (stored[field.key]?.value ?? '')),
    [values, stored],
  );

  const save = async (): Promise<void> => {
    if (changed.length === 0) return;
    setSaving(true);
    try {
      const collection = jet.collection(RESOURCE_ID, COLLECTION);
      await Promise.all(
        changed.map((field) => {
          const value = values[field.key] ?? '';
          const existing = stored[field.key];
          return existing
            ? collection.update({ primaryKey: existing.id, data: { key: field.key, value } })
            : collection.create({ data: { key: field.key, value } });
        }),
      );
      toast({ title: 'Textos salvos', description: `${changed.length} texto(s) atualizado(s).` });
      await load();
    } catch (error) {
      toast({ title: 'Erro ao salvar', description: getErrorMessage(error), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-lg">Textos do site</h1>
          <p className="text-sm text-muted-foreground">
            Edite os textos da Home e das Regras. Campos vazios usam o texto padrão.
          </p>
        </div>
        <Button onClick={() => void save()} disabled={saving || changed.length === 0}>
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Salvar{changed.length > 0 ? ` (${changed.length})` : ''}
        </Button>
      </div>

      <Tabs defaultValue={SITE_TEXT_PAGES[0]?.id}>
        <TabsList>
          {SITE_TEXT_PAGES.map((page) => (
            <TabsTrigger key={page.id} value={page.id}>
              {page.title}
            </TabsTrigger>
          ))}
        </TabsList>
        {SITE_TEXT_PAGES.map((page) => (
          <TabsContent key={page.id} value={page.id} className="space-y-4">
            {page.groups.map((group) => (
              <section key={group.id} className="space-y-4 rounded-2xl border bg-card p-5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{group.title}</h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {group.fields.map((field) => (
                    <div key={field.key} className={field.multiline ? 'space-y-2 md:col-span-2' : 'space-y-2'}>
                      <Label htmlFor={field.key}>
                        {field.label}
                        <span className="ml-2 font-mono text-[10px] text-muted-foreground">{field.key}</span>
                      </Label>
                      {field.multiline ? (
                        <Textarea
                          id={field.key}
                          rows={3}
                          value={values[field.key] ?? ''}
                          placeholder={field.fallback}
                          onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
                        />
                      ) : (
                        <Input
                          id={field.key}
                          value={values[field.key] ?? ''}
                          placeholder={field.fallback}
                          onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
