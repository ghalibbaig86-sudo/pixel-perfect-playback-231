import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { AppShell } from '@/components/layout/AppShell';
import { AccountAccess } from '@/components/agent/AccountAccess';
import { AgentChat } from '@/components/agent/AgentChat';
import { CreateAgentWizard } from '@/components/agent/CreateAgentWizard';
import { StatusBadge } from '@/components/agent/builder/fields';
import { Button } from '@/components/ui/button';
import { listAgents, saveAgent, deleteAgent } from '@/lib/business-agents.functions';
import { readConfig } from '@/lib/agent-config';
import { agentStatus } from '@/lib/agent-readiness';
import type { Tables } from '@/integrations/supabase/types';
import mascot from '@/assets/core-agent.png';
import { Plus, ArrowUpRight, Copy, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export const Route = createFileRoute('/agent')({
  head: () => ({ meta: [{ title: 'Business agents — Coreply' }, { name: 'description', content: 'Create and customize your business customer support agents.' }, { property: 'og:title', content: 'Business agents — Coreply' }, { property: 'og:description', content: 'Your business AI agent workspace.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: () => <AppShell><AccountAccess>{() => <Agents />}</AccountAccess></AppShell>,
});

function Agents() {
  const [agents, setAgents] = useState<Tables<'business_agents'>[]>([]);
  const [tab, setTab] = useState('Agents');
  const [creating, setCreating] = useState(false);
  const list = useServerFn(listAgents), save = useServerFn(saveAgent), remove = useServerFn(deleteAgent);
  useEffect(() => { list().then(setAgents).catch((e) => toast.error(e.message)); }, [list]);
  const duplicate = async (a: Tables<'business_agents'>) => {
    try { const copy = await save({ data: { name: `${a.name} copy`.slice(0, 120), config: readConfig(a.config) } }); setAgents((x) => [copy, ...x]); toast.success('Copied as a new draft.'); }
    catch (e) { toast.error(e instanceof Error ? e.message : 'Copy failed'); }
  };
  const destroy = async (a: Tables<'business_agents'>) => {
    if (!window.confirm(`Delete ${a.name}? Its conversations and versions are deleted too.`)) return;
    try { await remove({ data: a.id }); setAgents((x) => x.filter((v) => v.id !== a.id)); }
    catch (e) { toast.error(e instanceof Error ? e.message : 'Delete failed'); }
  };

  return (
    <div>
      <header className="mb-7 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0"><h1 className="truncate text-2xl font-semibold">Agent workspace</h1><p className="mt-1 text-sm text-muted-foreground">Your business, in good hands.</p></div>
        {!creating && tab === 'Agents' && <Button onClick={() => setCreating(true)}><Plus />Create agent</Button>}
      </header>
      <div className="mb-6 flex gap-2">{['Agents', 'Chat with Core'].map((t) => <Button key={t} variant={tab === t ? 'secondary' : 'ghost'} onClick={() => setTab(t)}>{t}</Button>)}</div>
      {tab === 'Chat with Core' ? <AgentChat /> : creating ? <CreateAgentWizard onCancel={() => setCreating(false)} /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {agents.map((a) => (
              <article key={a.id} className="rounded-lg bg-card p-5">
                <img src={mascot} alt="" width={816} height={816} className="mb-4 size-16" />
                <div className="mb-4 flex items-start justify-between gap-2"><h2 className="min-w-0 truncate font-semibold">{a.name}</h2><StatusBadge status={agentStatus(a)} /></div>
                <div className="flex items-center gap-2">
                  <Button asChild variant="secondary" size="sm"><Link to="/agent/$agentId" params={{ agentId: a.id }}>Open builder<ArrowUpRight /></Link></Button>
                  <Button variant="ghost" size="icon" aria-label={`Duplicate ${a.name}`} onClick={() => void duplicate(a)}><Copy /></Button>
                  <Button variant="ghost" size="icon" aria-label={`Delete ${a.name}`} onClick={() => void destroy(a)}><Trash2 /></Button>
                </div>
              </article>
            ))}
          </div>
          {!agents.length && (
            <div className="py-20 text-center"><img src={mascot} width={816} height={816} alt="" className="mx-auto size-32" /><h2 className="mt-4 text-lg font-semibold">Meet your next team member</h2><Button variant="link" onClick={() => setCreating(true)}>Create your first agent</Button></div>
          )}
        </>
      )}
    </div>
  );
}
