import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface DateTimeFieldProps {
  value: string | null;
  onChange: (value: string | null) => void;
}

const TIME_PATTERN = /^([01]?\d|2[0-3]):([0-5]\d)$/;

function toDate(value: string | null): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function DateTimeField({ value, onChange }: DateTimeFieldProps): React.ReactNode {
  const date = toDate(value);
  const [open, setOpen] = useState(false);
  const [timeDraft, setTimeDraft] = useState<string | null>(null);
  const timeText = timeDraft ?? (date ? format(date, 'HH:mm') : '');

  const applyDate = (day: Date | undefined): void => {
    if (!day) return;
    const next = new Date(day);
    next.setHours(date?.getHours() ?? 0, date?.getMinutes() ?? 0, 0, 0);
    onChange(next.toISOString());
    setOpen(false);
  };

  const applyTime = (text: string): void => {
    setTimeDraft(text);
    const match = TIME_PATTERN.exec(text);
    if (!match || !date) return;
    const next = new Date(date);
    next.setHours(Number(match[1]), Number(match[2]), 0, 0);
    onChange(next.toISOString());
  };

  return (
    <div className="flex gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" className="flex-1 justify-start font-normal">
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date ? format(date, 'dd/MM/yyyy') : 'Selecionar data'}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar mode="single" locale={ptBR} selected={date} onSelect={applyDate} />
        </PopoverContent>
      </Popover>
      <Input
        className="w-24"
        placeholder="HH:mm"
        value={timeText}
        disabled={!date}
        onChange={(event) => applyTime(event.target.value)}
        onBlur={() => setTimeDraft(null)}
      />
    </div>
  );
}
