import { ImagePlus, Loader2, X } from 'lucide-react';
import { useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/useToast';
import { getErrorMessage } from '@/lib/api';
import { jet, STORAGE_ID, STORAGE_RESOURCE_ID } from '@/lib/jet';

interface ImageFieldProps {
  value: string | null;
  onChange: (value: string | null) => void;
}

export function ImageField({ value, onChange }: ImageFieldProps): React.ReactNode {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const upload = async (file: File): Promise<void> => {
    setUploading(true);
    try {
      const response = await jet.storage(STORAGE_RESOURCE_ID, STORAGE_ID).uploadFile({
        path: 'br-rankings',
        fileName: `${Date.now()}-${file.name}`,
        file,
      });
      onChange(response.result.url);
    } catch (error) {
      toast({ title: 'Falha no upload', description: getErrorMessage(error), variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      {value ? (
        <img src={value} alt="" className="h-14 w-14 rounded-xl border object-cover" />
      ) : (
        <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-dashed text-muted-foreground">
          <ImagePlus className="h-5 w-5" />
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
          event.target.value = '';
        }}
      />
      <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => inputRef.current?.click()}>
        {uploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {value ? 'Trocar' : 'Enviar imagem'}
      </Button>
      {value && (
        <Button type="button" variant="ghost" size="icon" onClick={() => onChange(null)} aria-label="Remover">
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
