import { cn } from '@/lib/utils';
import type { Person } from '@/types';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';

function escapeRegExp(s: string) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** @Name → Mention-Link (wird unten als hervorgehobener Name dargestellt). */
function linkMentions(text: string, people: Person[]): string {
    if (!text.includes('@') || people.length === 0) return text;
    // längere Namen zuerst, damit "Jonas B" vor "Jonas" greift
    const names = [...people].sort((a, b) => b.name.length - a.name.length).map((p) => escapeRegExp(p.name));
    const re = new RegExp(`(^|[\\s(])@(${names.join('|')})(?![\\p{L}\\p{N}])`, 'giu');
    return text.replace(re, (_m, pre: string, name: string) => `${pre}[@${name}](mention:${encodeURIComponent(name)})`);
}

/**
 * Sichere Markdown-Darstellung (kein HTML erlaubt) mit Tabellen, Checklisten und @Erwähnungen.
 */
export function Markdown({ children, people = [], className }: { children: string | null | undefined; people?: Person[]; className?: string }) {
    if (!children) return null;
    return (
        <div className={cn('prose-wao', className)}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                urlTransform={(url) => (url.startsWith('mention:') ? url : defaultUrlTransform(url))}
                components={{
                    a: ({ href, children: linkChildren }) =>
                        href?.startsWith('mention:') ? (
                            <span className="bg-accent text-accent-foreground rounded px-1 font-medium no-underline">{linkChildren}</span>
                        ) : (
                            <a href={href} target="_blank" rel="noopener noreferrer">
                                {linkChildren}
                            </a>
                        ),
                }}
            >
                {linkMentions(children, people)}
            </ReactMarkdown>
        </div>
    );
}
