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
import { Plus, ArrowUpRight, Bot, Copy, PencilLine, Radio, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export const Route = createFileRoute('/agent')({
  head: () => ({ meta: [{ title: 'Business agents — Coreply' }, { name: 'description', content: 'Create and customize your business customer support agents.' }, { property: 'og:title', content: 'Business agents — Coreply' }, { property: 'og:description', content: 'Your business AI agent workspace.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: () => <AppShell><AccountAccess>{() => <Agents />}</AccountAccess></AppShell>,
});

const views = ['Agents', 'Chat with Core'] as const;
const thumbs = ['thumb-violet', 'thumb-blush', 'thumb-mint', 'thumb-sky'] as const;
const pill = 'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-opacity hover:opacity-90';

function Agents() {
  const [agents, setAgents] = useState<Tables<'business_agents'>[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<(typeof views)[number]>('Agents');
  const [creating, setCreating] = useState(false);
  const list = useServerFn(listAgents), save = useServerFn(saveAgent), remove = useServerFn(deleteAgent);
  useEffect(() => { list().then(setAgents).catch((e) => toast.error(e.message)).finally(() => setLoaded(true)); }, [list]);
  const duplicate = async (a: Tables<'business_agents'>) => {
    try { const copy = await save({ data: { name: `${a.name} copy`.slice(0, 120), config: readConfig(a.config) } }); setAgents((x) => [copy, ...x]); toast.success('Copied as a new draft.'); }
    catch (e) { toast.error(e instanceof Error ? e.message : 'Copy failed'); }
  };
  const destroy = async (a: Tables<'business_agents'>) => {
    if (!window.confirm(`Delete ${a.name}? Its conversations and versions are deleted too.`)) return;
    try { await remove({ data: a.id }); setAgents((x) => x.filter((v) => v.id !== a.id)); }
    catch (e) { toast.error(e instanceof Error ? e.message : 'Delete failed'); }
  };
  const startCreate = () => { setTab('Agents'); setCreating(true); };
  const live = agents.filter((a) => agentStatus(a) === 'live').length;
  const drafts = agents.filter((a) => agentStatus(a) === 'draft').length;
  const stats = [
    { label: 'Agents', value: agents.length, icon: Bot, tone: 'thumb-violet' },
    { label: 'Live', value: live, icon: Radio, tone: 'thumb-mint' },
    { label: 'Drafts', value: drafts, icon: PencilLine, tone: 'thumb-blush' },
  ];

  return (
    <div className="space-y-3">
      <section className="animate-in-up relative overflow-hidden rounded-2xl bg-lavender p-5 sm:p-6">
        <div className="relative z-10 max-w-md pr-24 sm:pr-0">
          <h1 className="text-lg font-semibold tracking-tight sm:text-xl">An AI teammate for your business</h1>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">Create a customer support agent, teach it about your business and put it on your website in minutes.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {!creating && <button type="button" onClick={startCreate} className={`${pill} bg-ink text-ink-foreground`}><Plus className="size-3.5" />Create agent</button>}
            <div role="group" aria-label="View" className="inline-flex gap-1 rounded-full bg-card/70 p-1">
              {views.map((v) => <button key={v} type="button" aria-pressed={tab === v} onClick={() => setTab(v)} className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${tab === v ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'}`}>{v}</button>)}
            </div>
          </div>
        </div>
        <img src={mascot} alt="" width={816} height={816} className="animate-float pointer-events-none absolute -bottom-6 -right-4 size-36 sm:right-8 sm:size-48" />
      </section>

      {tab === 'Chat with Core' ? (
        <section aria-label="Chat with Core" className="card-surface animate-in-up p-4 sm:p-5"><AgentChat /></section>
      ) : creating ? (
        <CreateAgentWizard onCancel={() => setCreating(false)} />
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3">
            {stats.map((s, i) => (
              <section key={s.label} className="card-surface card-hover-lift animate-in-up flex items-center gap-3 p-4" style={{ animationDelay: `${60 + i * 60}ms` }}>
                <span className={`hidden size-10 shrink-0 place-items-center rounded-xl text-violet sm:grid ${s.tone}`}><s.icon className="size-4" /></span>
                <div className="min-w-0"><p className="text-2xl font-bold leading-none">{loaded ? s.value : '–'}</p><p className="mt-1 text-[11px] text-muted-foreground">{s.label}</p></div>
              </section>
            ))}
          </div>

          {loaded && !agents.length ? (
            <section className="card-surface animate-in-up px-6 py-14 text-center">
              <img src={mascot} width={816} height={816} alt="" className="animate-float mx-auto size-28" />
              <h2 className="mt-4 text-base font-semibold">Meet your next team member</h2>
              <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-muted-foreground">Answer a few questions and your first agent is ready to preview.</p>
              <button type="button" onClick={startCreate} className={`${pill} mt-5 bg-primary text-primary-foreground`}>Create your first agent<ArrowUpRight className="size-3" /></button>
            </section>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {agents.map((a, i) => {
                const cfg = readConfig(a.config);
                return (
                  <article key={a.id} className="card-surface card-hover-lift animate-in-up overflow-hidden" style={{ animationDelay: `${180 + i * 60}ms` }}>
                    <div className={`relative h-20 ${thumbs[i % thumbs.length] ?? 'thumb-violet'}`}>
                      <img src={cfg.avatar || mascot} alt="" width={816} height={816} className="absolute -bottom-6 left-4 size-16 rounded-2xl bg-card object-cover p-1" style={{ boxShadow: 'var(--shadow-card)' }} />
                    </div>
                    <div className="p-4 pt-9">
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2"><h2 className="truncate text-sm font-semibold">{a.name}</h2><StatusBadge status={agentStatus(a)} /></div>
                      <p className="mt-1 truncate text-[11px] text-muted-foreground">{cfg.business || 'No business name yet'} · <span className="capitalize">{cfg.role}</span></p>
                      <div className="mt-4 flex items-center gap-1">
                        <Link to="/agent/$agentId" params={{ agentId: a.id }} className={`${pill} mr-auto bg-ink text-ink-foreground`}>Open builder<ArrowUpRight className="size-3" /></Link>
                        <Button variant="ghost" size="icon" className="rounded-full" aria-label={`Duplicate ${a.name}`} onClick={() => void duplicate(a)}><Copy /></Button>
                        <Button variant="ghost" size="icon" className="rounded-full" aria-label={`Delete ${a.name}`} onClick={() => void destroy(a)}><Trash2 /></Button>
                      </div>
                    </div>
                  </article>
                );
              })}
              {loaded && (
                <button type="button" onClick={startCreate} className="animate-in-up grid min-h-44 cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-lavender-strong p-4 text-violet transition-colors hover:bg-lavender/50">
                  <span className="flex flex-col items-center gap-2 text-xs font-medium"><span className="grid size-10 place-items-center rounded-full bg-lavender"><Plus className="size-4" /></span>New agent</span>
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
