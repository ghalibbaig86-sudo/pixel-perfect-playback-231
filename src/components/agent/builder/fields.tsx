import type { ReactNode } from 'react';
import type { AgentConfig } from '@/lib/agent-config';
import type { AgentStatus } from '@/lib/agent-readiness';
import { cn } from '@/lib/utils';

export type Change = <K extends keyof AgentConfig>(key: K, value: AgentConfig[K]) => void;
export type EditorProps = { config: AgentConfig; change: Change };

export const inkPill = 'rounded-full bg-ink text-ink-foreground hover:bg-ink/90';
export const softRow = 'flex flex-wrap items-center justify-between gap-3 rounded-xl bg-background px-3 py-2.5 text-xs font-medium';

export function Panel({ title, hint, action, className, children }: { title: string; hint?: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={cn('card-surface soft-fields animate-in-up min-w-0 p-4 sm:p-5', className)}>
      <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <h2 className="text-[13px] font-semibold">{title}</h2>
          {hint && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5 text-xs font-medium">
      <span>{label}</span>
      {children}
      {hint && <span className="block font-normal text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly { value: T; label: string }[]; onChange: (value: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full flex-wrap gap-1 rounded-full bg-background p-1">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)} className={cn('cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground', value === o.value && 'bg-ink text-ink-foreground hover:text-ink-foreground')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

const statusStyle: Record<AgentStatus, string> = { draft: 'bg-lavender text-violet', live: 'bg-mint text-foreground', offline: 'bg-muted text-muted-foreground' };
const statusLabel: Record<AgentStatus, string> = { draft: 'Draft', live: 'Live', offline: 'Offline' };
export function StatusBadge({ status }: { status: AgentStatus }) {
  return <span className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium', statusStyle[status])}><span className={cn('size-1.5 rounded-full bg-current', status === 'live' && 'opacity-70')} />{statusLabel[status]}</span>;
}

export function Pill({ tone, children }: { tone: 'ok' | 'warn' | 'bad' | 'muted'; children: ReactNode }) {
  const tones = { ok: 'bg-mint text-foreground', warn: 'bg-blush text-foreground', bad: 'bg-destructive/15 text-destructive', muted: 'bg-muted text-muted-foreground' };
  return <span className={cn('inline-flex shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium', tones[tone])}>{children}</span>;
}
