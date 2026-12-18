import type { AgentStatus } from '@/lib/agent-readiness';
import { Pill } from './fields';

const channels = [
  { name: 'WhatsApp', note: 'Not available yet. Each business will connect its own WhatsApp Business number.' },
  { name: 'Instagram', note: 'Not available yet. You can preview message style in the Build tab.' },
  { name: 'Messenger', note: 'Not available yet.' },
  { name: 'Telegram', note: 'Not available yet.' },
];
const apps = [
  { name: 'Google Sheets', note: 'Send captured leads to a spreadsheet you choose.' },
  { name: 'Gmail', note: 'Let the agent prepare follow-up emails from your mailbox.' },
  { name: 'Google Calendar', note: 'Check availability and take booking requests.' },
];

export function IntegrationsTab({ status }: { status: AgentStatus }) {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="space-y-3">
        <h2 className="text-sm font-semibold">Channels</h2>
        <ul className="divide-y divide-border rounded-lg bg-card">
          <li className="flex items-start justify-between gap-3 p-4"><div><p className="text-sm font-medium">Website widget</p><p className="mt-1 text-xs text-muted-foreground">Install code and link are in the Publish tab.</p></div><Pill tone={status === 'live' ? 'ok' : 'muted'}>{status === 'live' ? 'Live' : status === 'offline' ? 'Offline' : 'Not published'}</Pill></li>
          {channels.map((c) => <li key={c.name} className="flex items-start justify-between gap-3 p-4"><div><p className="text-sm font-medium">{c.name}</p><p className="mt-1 text-xs text-muted-foreground">{c.note}</p></div><Pill tone="muted">Coming later</Pill></li>)}
        </ul>
      </section>
      <section className="space-y-3">
        <h2 className="text-sm font-semibold">Business apps</h2>
        <ul className="divide-y divide-border rounded-lg bg-card">
          {apps.map((a) => <li key={a.name} className="flex items-start justify-between gap-3 p-4"><div><p className="text-sm font-medium">{a.name}</p><p className="mt-1 text-xs text-muted-foreground">{a.note}</p></div><Pill tone="muted">Not connected</Pill></li>)}
        </ul>
        <p className="text-xs text-muted-foreground">Connecting these is not built yet. When it is, each business signs in to its own Google account; nothing is shared between businesses.</p>
      </section>
    </div>
  );
}
