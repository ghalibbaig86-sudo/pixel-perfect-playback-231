import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { agentActivity } from '@/lib/business-agents.functions';
import { Button } from '@/components/ui/button';

type Row = Awaited<ReturnType<typeof agentActivity>>[number];
const leadKeys = ['name', 'email', 'phone', 'company'] as const;

function leadOf(row: Row): Partial<Record<(typeof leadKeys)[number], string>> | null {
  const lead = row.lead;
  if (!lead || typeof lead !== 'object' || Array.isArray(lead)) return null;
  return Object.fromEntries(leadKeys.map((k) => [k, typeof lead[k] === 'string' ? lead[k] : '']));
}
function transcript(row: Row): { role: string; text: string }[] {
  if (!Array.isArray(row.messages)) return [];
  return row.messages.flatMap((m) => {
    if (!m || typeof m !== 'object' || Array.isArray(m)) return [];
    const parts = Array.isArray(m['parts']) ? m['parts'] : [];
    const text = parts.map((p) => (p && typeof p === 'object' && !Array.isArray(p) && typeof p['text'] === 'string' ? p['text'] : '')).join('');
    return text ? [{ role: m['role'] === 'user' ? 'Visitor' : 'Agent', text }] : [];
  });
}

export function ToolsTab({ agentId }: { agentId: string }) {
  const load = useServerFn(agentActivity);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState('');
  const refresh = () => { setError(''); load({ data: agentId }).then(setRows).catch((e) => setError(e instanceof Error ? e.message : 'Could not load activity.')); };
  useEffect(refresh, [load, agentId]);
  if (error) return <p role="alert" className="text-sm text-destructive">{error} <Button className="rounded-full" variant="link" onClick={refresh}>Try again</Button></p>;
  if (!rows) return <p className="text-sm text-muted-foreground">Loading activity…</p>;
  const leads = rows.flatMap((r) => { const lead = leadOf(r); return lead ? [{ id: r.id, at: r.created_at, lead }] : []; });

  return (
    <div className="grid gap-3 lg:grid-cols-2 lg:items-start">
      <section className="card-surface animate-in-up min-w-0 space-y-3 p-4 sm:p-5">
        <div className="flex items-center justify-between"><h2 className="text-[13px] font-semibold">Leads · {leads.length}</h2><Button className="rounded-full" variant="ghost" size="sm" onClick={refresh}>Refresh</Button></div>
        {leads.length ? (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-muted-foreground"><tr><th className="p-3 font-medium">Name</th><th className="p-3 font-medium">Email</th><th className="p-3 font-medium">Phone</th><th className="p-3 font-medium">Company</th><th className="p-3 font-medium">Date</th></tr></thead>
              <tbody className="divide-y divide-border">{leads.map((l) => <tr key={l.id}><td className="p-3">{l.lead.name || '—'}</td><td className="p-3">{l.lead.email || '—'}</td><td className="p-3">{l.lead.phone || '—'}</td><td className="p-3">{l.lead.company || '—'}</td><td className="p-3 whitespace-nowrap text-muted-foreground">{new Date(l.at).toLocaleDateString()}</td></tr>)}</tbody>
            </table>
          </div>
        ) : <p className="text-sm text-muted-foreground">No leads yet. Turn on lead capture in Build, then publish.</p>}
      </section>
      <section className="card-surface animate-in-up min-w-0 space-y-3 p-4 sm:p-5">
        <h2 className="text-[13px] font-semibold">Customer conversations · {rows.length}</h2>
        {rows.map((r) => (
          <details key={r.id} className="rounded-xl border border-border p-3">
            <summary className="cursor-pointer text-sm">{new Date(r.created_at).toLocaleString()} · {transcript(r).length} messages</summary>
            <div className="mt-3 space-y-2">{transcript(r).map((m, i) => <p key={i} className="text-sm"><span className="font-medium">{m.role}: </span><span className="whitespace-pre-wrap">{m.text}</span></p>)}</div>
          </details>
        ))}
        {!rows.length && <p className="text-sm text-muted-foreground">Conversations from your live agent appear here. Test chats are not recorded.</p>}
      </section>
    </div>
  );
}
