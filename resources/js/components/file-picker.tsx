import { Button } from '@/components/ui/button';
import { formatBytes } from '@/lib/format';
import { Paperclip, X } from 'lucide-react';
import { useRef } from 'react';

/** Mehrere Dateien anhängen (z. B. Angebote als PDF, Fotos). */
export function FilePicker({ files, onChange, max = 10 }: { files: File[]; onChange: (files: File[]) => void; max?: number }) {
    const ref = useRef<HTMLInputElement>(null);
    return (
        <div className="space-y-2">
            <input
                ref={ref}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => {
                    onChange([...files, ...Array.from(e.target.files ?? [])].slice(0, max));
                    e.target.value = '';
                }}
            />
            {files.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                    {files.map((f, i) => (
                        <li key={i} className="bg-muted/50 flex items-center gap-1.5 rounded-md border py-1 pr-1 pl-2 text-xs">
                            <span className="max-w-48 truncate">{f.name}</span>
                            <span className="text-muted-foreground">{formatBytes(f.size)}</span>
                            <button
                                type="button"
                                className="hover:bg-background rounded p-0.5"
                                aria-label={`${f.name} entfernen`}
                                onClick={() => onChange(files.filter((_, j) => j !== i))}
                            >
                                <X className="size-3.5" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {files.length < max && (
                <Button type="button" variant="ghost" size="sm" onClick={() => ref.current?.click()}>
                    <Paperclip /> Datei anhängen
                </Button>
            )}
        </div>
    );
}
