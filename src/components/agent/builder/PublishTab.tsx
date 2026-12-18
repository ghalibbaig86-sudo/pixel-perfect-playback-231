import { CheckCircle2, Circle, Copy, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { readiness, type AgentStatus } from '@/lib/agent-readiness';
import { Field, inkPill, type EditorProps } from './fields';

export type VersionRow = { id: string; version: number; created_at: string };

export function PublishTab({ agentId, name, config, change, status, unpublished, busy, versions, onPublish, onOffline, onRestore }: EditorProps & {
  agentId: string; name: string; status: AgentStatus; unpublished: boolean; busy: boolean; versions: VersionRow[];
  onPublish: () => void; onOffline: (offline: boolean) => void; onRestore: (versionId: string) => void;
}) {
  const items = readiness(name, config);
  const ready = items.every((i) => i.ok || !i.required);
  const origin = typeof window === 'undefined' ? '' : window.location.origin;
  const embed = `<script src="${origin}/coreply-widget.js" data-agent="${agentId}" data-position="${config.position}" data-width="${config.width}" data-height="${config.height}" data-launcher="${config.launcher}" data-color="${config.color}" data-radius="${config.radius}" defer></script>`;
  const link = `${origin}/widget/${agentId}`;
  const copy = (value: string, label: string) => navigator.clipboard.writeText(value).then(() => toast.success(`${label} copied`), () => toast.error('Copy failed — select the text and copy it manually.'));

  return (
    <div className="grid gap-3 lg:grid-cols-2 lg:items-start">
      <section className="card-surface soft-fields animate-in-up space-y-4 p-4 sm:p-5">
        <h2 className="text-[13px] font-semibold">Readiness checklist</h2>
        <ul className="divide-y divide-border rounded-xl border border-border">
          {items.map((i) => (
            <li key={i.id} className="flex items-start gap-3 p-3 text-sm">
              {i.ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-violet" /> : i.required ? <Circle className="mt-0.5 size-4 shrink-0 text-destructive" /> : <AlertTriangle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
              <div><p>{i.label}{!i.required && <span className="text-muted-foreground"> · recommended</span>}</p>{!i.ok && <p className="text-xs text-muted-foreground">{i.hint}</p>}</div>
            </li>
          ))}
        </ul>
        <div className="space-y-3 rounded-2xl bg-lavender p-4">
          <p className="text-sm font-medium">
            {status === 'draft' ? 'This agent is a draft. Customers cannot reach it yet.' : status === 'offline' ? 'This agent is offline. Customers see that it is unavailable.' : unpublished ? 'Live — your latest draft changes are not visible to customers yet.' : 'Live and up to date.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button className={inkPill} disabled={!ready || busy || (status === 'live' && !unpublished)} onClick={onPublish}>{status === 'draft' ? 'Publish agent' : 'Update live agent'}</Button>
            {status === 'live' && <Button className="rounded-full" variant="outline" disabled={busy} onClick={() => onOffline(true)}>Take offline</Button>}
            {status === 'offline' && <Button className="rounded-full" variant="outline" disabled={busy} onClick={() => onOffline(false)}>Bring back online</Button>}
          </div>
          {!ready && <p className="text-xs text-muted-foreground">Finish the required items above to publish.</p>}
        </div>

        <h2 className="pt-2 text-[13px] font-semibold">Version history</h2>
        <ul className="divide-y divide-border rounded-xl border border-border">
          {versions.map((v, index) => (
            <li key={v.id} className="flex items-center justify-between gap-3 p-3 text-sm">
              <span>Version {v.version}{index === 0 && status !== 'draft' ? ' · current live' : ''}<span className="block text-xs text-muted-foreground">{new Date(v.created_at).toLocaleString()}</span></span>
              <Button className="rounded-full" variant="ghost" size="sm" disabled={busy} onClick={() => onRestore(v.id)}>Restore to draft</Button>
            </li>
          ))}
          {!versions.length && <li className="p-4 text-sm text-muted-foreground">Each publish is kept here so you can go back.</li>}
        </ul>
      </section>

      <section className="card-surface soft-fields animate-in-up space-y-4 p-4 sm:p-5">
        <h2 className="text-[13px] font-semibold">Install on your website</h2>
        <p className="text-xs text-muted-foreground">{status === 'draft' ? 'Publish the agent first — the code below only works for a live agent.' : 'Paste this code before the closing </body> tag of your website.'} Copy it from your published Coreply address, not the preview.</p>
        <Textarea readOnly aria-label="Embed code" rows={5} className="font-mono text-xs" value={embed} onFocus={(e) => e.target.select()} />
        <Button className="rounded-full" variant="secondary" size="sm" onClick={() => copy(embed, 'Embed code')}><Copy />Copy embed code</Button>
        <div className="space-y-1.5 text-xs font-medium">
          <p>Direct chat link</p>
          <div className="flex gap-2"><input readOnly aria-label="Direct chat link" value={link} className="min-w-0 flex-1 rounded-md border border-input bg-card px-3 py-2 text-xs font-normal" onFocus={(e) => e.target.select()} /><Button className="rounded-full" variant="secondary" size="sm" onClick={() => copy(link, 'Link')}><Copy />Copy link</Button></div>
          <p className="font-normal text-muted-foreground">Share this link to let customers chat without your website.</p>
        </div>
        <Field label="Allowed websites (one per line)" hint="Leave empty to allow any website. Takes effect after you publish.">
          <Textarea rows={3} placeholder="your-business.com" value={config.domains} onChange={(e) => change('domains', e.target.value)} />
        </Field>
      </section>
    </div>
  );
}
