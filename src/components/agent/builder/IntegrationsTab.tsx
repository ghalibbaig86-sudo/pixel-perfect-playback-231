import { CalendarDays, Camera, Globe, Mail, MessageCircle, Send, Smartphone, Table2, type LucideIcon } from 'lucide-react';
import type { AgentStatus } from '@/lib/agent-readiness';
import { Panel, Pill } from './fields';

type Item = { name: string; note: string; icon: LucideIcon; tone: string };
const channels: Item[] = [
  { name: 'WhatsApp', note: 'Not available yet. Each business will connect its own WhatsApp Business number.', icon: Smartphone, tone: 'thumb-mint' },
  { name: 'Instagram', note: 'Not available yet. You can preview message style in the Build tab.', icon: Camera, tone: 'thumb-blush' },
  { name: 'Messenger', note: 'Not available yet.', icon: MessageCircle, tone: 'thumb-sky' },
  { name: 'Telegram', note: 'Not available yet.', icon: Send, tone: 'thumb-sky' },
];
const apps: Item[] = [
  { name: 'Google Sheets', note: 'Send captured leads to a spreadsheet you choose.', icon: Table2, tone: 'thumb-mint' },
  { name: 'Gmail', note: 'Let the agent prepare follow-up emails from your mailbox.', icon: Mail, tone: 'thumb-blush' },
  { name: 'Google Calendar', note: 'Check availability and take booking requests.', icon: CalendarDays, tone: 'thumb-sky' },
];

function Tile({ item, pill }: { item: Item; pill: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 rounded-xl bg-background p-3">
      <span className={`grid size-10 place-items-center rounded-xl text-violet ${item.tone}`}><item.icon className="size-4" /></span>
      <div className="min-w-0"><p className="text-[13px] font-medium">{item.name}</p><p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{item.note}</p></div>
      {pill}
    </li>
  );
}

export function IntegrationsTab({ status }: { status: AgentStatus }) {
  return (
    <div className="grid gap-3 lg:grid-cols-2 lg:items-start">
      <Panel title="Channels" hint="Where customers can talk to your agent.">
        <ul className="space-y-2">
          <Tile item={{ name: 'Website widget', note: 'Install code and link are in the Publish tab.', icon: Globe, tone: 'thumb-violet' }} pill={<Pill tone={status === 'live' ? 'ok' : 'muted'}>{status === 'live' ? 'Live' : status === 'offline' ? 'Offline' : 'Not published'}</Pill>} />
          {channels.map((c) => <Tile key={c.name} item={c} pill={<Pill tone="muted">Coming later</Pill>} />)}
        </ul>
      </Panel>
      <Panel title="Business apps" hint="Connecting these is not built yet. When it is, each business signs in to its own Google account; nothing is shared between businesses.">
        <ul className="space-y-2">
          {apps.map((a) => <Tile key={a.name} item={a} pill={<Pill tone="muted">Not connected</Pill>} />)}
        </ul>
      </Panel>
    </div>
  );
}
