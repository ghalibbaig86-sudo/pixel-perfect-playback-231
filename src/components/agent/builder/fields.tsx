import type { ReactNode } from 'react';
import type { AgentConfig } from '@/lib/agent-config';
import type { AgentStatus } from '@/lib/agent-readiness';
import { cn } from '@/lib/utils';

export type Change = <K extends keyof AgentConfig>(key: K, value: AgentConfig[K]) => void;
export type EditorProps = { config: AgentConfig; change: Change };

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
    <div role="group" aria-label={label} className="inline-flex max-w-full flex-wrap gap-1 rounded-lg bg-muted p-1">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)} className={cn('cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors', value === o.value && 'bg-card text-foreground shadow-xs')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

const statusStyle: Record<AgentStatus, string> = { draft: 'bg-lavender text-violet', live: 'bg-mint text-foreground', offline: 'bg-muted text-muted-foreground' };
const statusLabel: Record<AgentStatus, string> = { draft: 'Draft', live: 'Live', offline: 'Offline' };
export function StatusBadge({ status }: { status: AgentStatus }) {
  return <span className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium', statusStyle[status])}><span className={cn('size-1.5 rounded-full bg-current', status === 'live' && 'opacity-70')} />{statusLabel[status]}</span>;
}

export function Pill({ tone, children }: { tone: 'ok' | 'warn' | 'bad' | 'muted'; children: ReactNode }) {
  const tones = { ok: 'bg-mint text-foreground', warn: 'bg-blush text-foreground', bad: 'bg-destructive/15 text-destructive', muted: 'bg-muted text-muted-foreground' };
  return <span className={cn('inline-flex shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium', tones[tone])}>{children}</span>;
}
