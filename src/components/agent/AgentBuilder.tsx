import { useCallback, useEffect, useRef, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ArrowLeft, GraduationCap, Inbox, Paintbrush, Plug, Rocket } from 'lucide-react';
import { cn } from '@/lib/utils';
import mascot from '@/assets/core-agent.png';
import { saveAgent, publishAgent, setAgentOffline, listVersions, restoreVersion } from '@/lib/business-agents.functions';
import { readConfig, type AgentConfig } from '@/lib/agent-config';
import { agentStatus, canPublish } from '@/lib/agent-readiness';
import type { Tables } from '@/integrations/supabase/types';
import { BuildTab } from './builder/BuildTab';
import { TrainTab } from './builder/TrainTab';
import { IntegrationsTab } from './builder/IntegrationsTab';
import { ToolsTab } from './builder/ToolsTab';
import { PublishTab, type VersionRow } from './builder/PublishTab';
import { StatusBadge, inkPill, type Change } from './builder/fields';

const tabs = [{ id: 'Build', icon: Paintbrush }, { id: 'Train', icon: GraduationCap }, { id: 'Integrations', icon: Plug }, { id: 'Tools', icon: Inbox }, { id: 'Publish', icon: Rocket }] as const;
type SaveState = 'saved' | 'unsaved' | 'saving' | 'error';
const saveLabel: Record<SaveState, string> = { saved: 'All changes saved', unsaved: 'Unsaved changes', saving: 'Saving…', error: 'Could not save' };

export function AgentBuilder({ agent: initial }: { agent: Tables<'business_agents'> }) {
  const [agent, setAgent] = useState(initial);
  const [name, setName] = useState(initial.name);
  const [config, setConfig] = useState<AgentConfig>(() => readConfig(initial.config));
  const [tab, setTab] = useState<string>('Build');
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const [busy, setBusy] = useState(false);
  const [versions, setVersions] = useState<VersionRow[]>([]);
  const save = useServerFn(saveAgent), publish = useServerFn(publishAgent), offline = useServerFn(setAgentOffline), loadVersions = useServerFn(listVersions), restore = useServerFn(restoreVersion);

  const snapshot = JSON.stringify({ name, config });
  const saved = useRef(snapshot);
  const current = useRef({ name, config, snapshot });
  current.current = { name, config, snapshot };

  const change: Change = useCallback((key, value) => setConfig((c) => ({ ...c, [key]: value })), []);
  const persist = useCallback(async () => {
    const draft = current.current;
    if (!draft.name.trim()) { setSaveState('error'); return; }
    setSaveState('saving');
    try {
      await save({ data: { id: initial.id, name: draft.name, config: draft.config } });
      saved.current = draft.snapshot;
      setSaveState(current.current.snapshot === draft.snapshot ? 'saved' : 'unsaved');
    } catch (e) {
      setSaveState('error'); // Edits stay on screen so nothing is lost.
      toast.error(e instanceof Error ? e.message : 'Save failed');
    }
  }, [save, initial.id]);

  // Autosave about a second after the last edit.
  useEffect(() => {
    if (snapshot === saved.current) return;
    setSaveState('unsaved');
    const timer = setTimeout(() => void persist(), 1000);
    return () => clearTimeout(timer);
  }, [snapshot, persist]);
  useEffect(() => {
    if (saveState === 'saved') return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [saveState]);
  useEffect(() => { loadVersions({ data: initial.id }).then(setVersions).catch(() => undefined); }, [loadVersions, initial.id]);

  const status = agentStatus(agent);
  const unpublished = status !== 'draft' && JSON.stringify(readConfig(agent.published_config)) !== JSON.stringify(config);
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    try { await work(); } catch (e) { toast.error(e instanceof Error ? e.message : 'Something went wrong. Your live agent was not changed.'); } finally { setBusy(false); }
  };
  const onPublish = () => {
    if (!canPublish(name, config)) { setTab('Publish'); toast.error('Finish the checklist before publishing.'); return; }
    void run(async () => {
      const draft = current.current;
      const result = await publish({ data: { id: initial.id, name: draft.name, config: draft.config } });
      saved.current = draft.snapshot;
      setAgent(result.agent);
      setVersions((v) => [result.version, ...v]);
      setSaveState(current.current.snapshot === draft.snapshot ? 'saved' : 'unsaved');
      toast.success(`Version ${result.version.version} is live.`);
    });
  };
  const onOffline = (value: boolean) => void run(async () => { setAgent(await offline({ data: { id: initial.id, offline: value } })); toast.success(value ? 'Agent is offline.' : 'Agent is back online.'); });
  const onRestore = (versionId: string) => void run(async () => {
    const row = await restore({ data: { agentId: initial.id, versionId } });
    const restored = readConfig(row.config);
    saved.current = JSON.stringify({ name: current.current.name, config: restored });
    setAgent(row);
    setConfig(restored);
    toast.success('Restored into your draft. Publish to make it live.');
  });

  return (
    <div>
      <header className="card-surface animate-in-up mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3 sm:p-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/agent" aria-label="Back to agents" title="Back to agents" className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft className="size-4" /></Link>
          <img src={config.avatar || mascot} alt="" width={816} height={816} className="thumb-violet hidden size-11 shrink-0 rounded-2xl object-cover sm:block" />
          <div className="min-w-0">
            <div className="flex min-w-0 items-center gap-2">
              <input aria-label="Agent name" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} size={Math.max(name.length, 6)} className="min-w-0 max-w-full shrink truncate rounded-md bg-transparent text-base font-semibold outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:text-lg" />
              <StatusBadge status={status} />
            </div>
            <p role="status" className={`mt-0.5 text-[11px] ${saveState === 'error' ? 'text-destructive' : 'text-muted-foreground'}`}>
              {saveState === 'error' && !name.trim() ? 'Add a name to save' : saveLabel[saveState]}
              {saveState === 'error' && name.trim() && <Button variant="link" size="sm" className="h-auto px-1 text-[11px]" onClick={() => void persist()}>Retry</Button>}
            </p>
          </div>
        </div>
        <Button size="sm" className={cn(inkPill, 'px-4')} disabled={busy || (status === 'live' && !unpublished)} onClick={onPublish}><Rocket />{status === 'draft' ? 'Publish' : unpublished || status === 'offline' ? 'Update live' : 'Published'}</Button>
      </header>

      <nav aria-label="Builder tabs" className="animate-in-up mb-3 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-card p-1" style={{ boxShadow: 'var(--shadow-card)', animationDelay: '60ms' }}>
        {tabs.map(({ id, icon: Icon }) => (
          <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)} className={cn('flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors', tab === id ? 'bg-ink text-ink-foreground' : 'text-muted-foreground hover:text-foreground')}>
            <Icon className="size-3.5" />{id}
          </button>
        ))}
      </nav>

      {tab === 'Build' && <BuildTab agentId={initial.id} config={config} change={change} />}
      {tab === 'Train' && <TrainTab agentId={initial.id} config={config} change={change} />}
      {tab === 'Integrations' && <IntegrationsTab status={status} />}
      {tab === 'Tools' && <ToolsTab agentId={initial.id} />}
      {tab === 'Publish' && <PublishTab agentId={initial.id} name={name} config={config} change={change} status={status} unpublished={unpublished} busy={busy} versions={versions} onPublish={onPublish} onOffline={onOffline} onRestore={onRestore} />}
    </div>
  );
}
