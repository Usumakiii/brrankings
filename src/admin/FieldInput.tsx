import { DateTimeField } from '@/admin/DateTimeField';
import type { FieldDef, FieldOption, FormValues } from '@/admin/config';
import { ImageField } from '@/admin/ImageField';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

export type { FormValues };

interface FieldInputProps {
  field: FieldDef;
  value: unknown;
  relationOptions: FieldOption[];
  onChange: (value: unknown) => void;
}

const NONE = '__none__';

function asString(value: unknown): string {
  return value === null || value === undefined ? '' : String(value);
}

function OptionSelect(props: {
  value: string;
  options: FieldOption[];
  optional: boolean;
  onChange: (value: string | null) => void;
}): React.ReactNode {
  return (
    <Select
      value={props.value === '' ? undefined : props.value}
      onValueChange={(next) => props.onChange(next === NONE ? null : next)}
    >
      <SelectTrigger>
        <SelectValue placeholder="Selecionar" />
      </SelectTrigger>
      <SelectContent>
        {props.optional && <SelectItem value={NONE}>Nenhum</SelectItem>}
        {props.options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function FieldInput({ field, value, relationOptions, onChange }: FieldInputProps): React.ReactNode {
  switch (field.type) {
    case 'textarea':
      return <Textarea rows={3} value={asString(value)} onChange={(event) => onChange(event.target.value)} />;
    case 'html':
      return (
        <Textarea
          rows={8}
          className="font-mono text-xs"
          value={asString(value)}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case 'number':
      return (
        <Input
          type="number"
          value={asString(value)}
          onChange={(event) => onChange(event.target.value === '' ? null : Number(event.target.value))}
        />
      );
    case 'boolean':
      return <Switch checked={value === true} onCheckedChange={onChange} />;
    case 'datetime':
      return <DateTimeField value={typeof value === 'string' ? value : null} onChange={onChange} />;
    case 'image':
      return <ImageField value={typeof value === 'string' && value ? value : null} onChange={onChange} />;
    case 'select':
      return (
        <OptionSelect
          value={asString(value)}
          options={field.options ?? []}
          optional={!field.required}
          onChange={onChange}
        />
      );
    case 'relation':
      return (
        <OptionSelect
          value={asString(value)}
          options={relationOptions}
          optional={!field.required}
          onChange={(next) => onChange(next === null ? null : Number(next))}
        />
      );
    default:
      return <Input value={asString(value)} onChange={(event) => onChange(event.target.value)} />;
  }
}
