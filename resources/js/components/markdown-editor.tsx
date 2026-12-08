import { Markdown } from '@/components/markdown';
import { PersonAvatar } from '@/components/person-avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { Person } from '@/types';
import { Eye, Pencil } from 'lucide-react';
import { type KeyboardEvent, useMemo, useRef, useState } from 'react';

/**
 * Textfeld für Beiträge und Notizen: Markdown, Vorschau und @-Vervollständigung für Namen.
 */
export function MarkdownEditor({
    value,
    onChange,
    people = [],
    placeholder,
    rows = 5,
    id,
    autoFocus,
    className,
}: {
    value: string;
    onChange: (value: string) => void;
    people?: Person[];
    placeholder?: string;
    rows?: number;
    id?: string;
    autoFocus?: boolean;
    className?: string;
}) {
    const ref = useRef<HTMLTextAreaElement>(null);
    const [preview, setPreview] = useState(false);
    const [query, setQuery] = useState<string | null>(null);
    const [active, setActive] = useState(0);

    const matches = useMemo(() => {
        if (query === null) return [];
        const q = query.toLowerCase();
        return people.filter((p) => p.name.toLowerCase().startsWith(q) || p.name.toLowerCase().includes(q)).slice(0, 6);
    }, [query, people]);

    function detectMention(text: string, caret: number) {
        const before = text.slice(0, caret);
        const m = before.match(/(?:^|[\s(])@([\p{L}\p{N}._-]{0,20})$/u);
        setQuery(m ? m[1] : null);
        setActive(0);
    }

    function insertMention(person: Person) {
        const el = ref.current;
        if (!el) return;
        const caret = el.selectionStart;
        const before = value.slice(0, caret).replace(/@([\p{L}\p{N}._-]{0,20})$/u, `@${person.name} `);
        const next = before + value.slice(caret);
        onChange(next);
        setQuery(null);
        requestAnimationFrame(() => {
            el.focus();
            el.setSelectionRange(before.length, before.length);
        });
    }

    function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
        if (matches.length === 0) return;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((a) => (a + 1) % matches.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => (a - 1 + matches.length) % matches.length);
        } else if (e.key === 'Enter' || e.key === 'Tab') {
            e.preventDefault();
            insertMention(matches[active]);
        } else if (e.key === 'Escape') {
            setQuery(null);
        }
    }

    return (
        <div className={cn('space-y-1.5', className)}>
            <div className="relative">
                {preview ? (
                    <div className="bg-background min-h-24 rounded-md border px-3 py-2 text-sm">
                        {value.trim() ? (
                            <Markdown people={people}>{value}</Markdown>
                        ) : (
                            <span className="text-muted-foreground">Nichts zum Anzeigen.</span>
                        )}
                    </div>
                ) : (
                    <Textarea
                        ref={ref}
                        id={id}
                        rows={rows}
                        value={value}
                        autoFocus={autoFocus}
                        placeholder={placeholder}
                        onChange={(e) => {
                            onChange(e.target.value);
                            detectMention(e.target.value, e.target.selectionStart);
                        }}
                        onKeyDown={onKeyDown}
                        onBlur={() => setTimeout(() => setQuery(null), 150)}
                    />
                )}
                {!preview && matches.length > 0 && (
                    <ul className="bg-popover absolute left-2 z-20 mt-1 w-60 overflow-hidden rounded-md border shadow-lg" role="listbox">
                        {matches.map((p, i) => (
                            <li key={p.id} role="option" aria-selected={i === active}>
                                <button
                                    type="button"
                                    className={cn('flex w-full items-center gap-2 px-3 py-2 text-left text-sm', i === active && 'bg-accent')}
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        insertMention(p);
                                    }}
                                >
                                    <PersonAvatar person={p} size="xs" />
                                    {p.name}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            <div className="text-muted-foreground flex items-center justify-between gap-2 text-xs">
                <span>**fett**, _kursiv_, - Liste, [ ] Checkliste, @Name erwähnt</span>
                <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => setPreview((p) => !p)}>
                    {preview ? <Pencil aria-hidden="true" /> : <Eye aria-hidden="true" />}
                    {preview ? 'Bearbeiten' : 'Vorschau'}
                </Button>
            </div>
        </div>
    );
}
