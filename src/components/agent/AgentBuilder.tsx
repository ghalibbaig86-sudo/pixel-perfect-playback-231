import { useCallback, useEffect, useRef, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { saveAgent, publishAgent, setAgentOffline, listVersions, restoreVersion } from '@/lib/business-agents.functions';
import { readConfig, type AgentConfig } from '@/lib/agent-config';
import { agentStatus, canPublish } from '@/lib/agent-readiness';
import type { Tables } from '@/integrations/supabase/types';
import { BuildTab } from './builder/BuildTab';
import { TrainTab } from './builder/TrainTab';
import { IntegrationsTab } from './builder/IntegrationsTab';
import { ToolsTab } from './builder/ToolsTab';
import { PublishTab, type VersionRow } from './builder/PublishTab';
import { StatusBadge, type Change } from './builder/fields';

const tabs = ['Build', 'Train', 'Integrations', 'Tools', 'Publish'] as const;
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
      <header className="mb-4 grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground"><Link to="/agent" className="hover:text-foreground">Agents</Link> / Builder</nav>
          <div className="mt-1 flex min-w-0 items-center gap-2">
            <input aria-label="Agent name" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} size={Math.max(name.length, 6)} className="min-w-0 max-w-full shrink truncate rounded-md bg-transparent text-xl font-semibold outline-hidden focus-visible:ring-2 focus-visible:ring-ring" />
            <StatusBadge status={status} />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <p role="status" className={`hidden text-xs sm:block ${saveState === 'error' ? 'text-destructive' : 'text-muted-foreground'}`}>
            {saveState === 'error' && !name.trim() ? 'Add a name to save' : saveLabel[saveState]}
            {saveState === 'error' && name.trim() && <Button variant="link" size="sm" className="h-auto px-1" onClick={() => void persist()}>Retry</Button>}
          </p>
          <Button size="sm" disabled={busy || (status === 'live' && !unpublished)} onClick={onPublish}>{status === 'draft' ? 'Publish' : unpublished || status === 'offline' ? 'Update live' : 'Published'}</Button>
        </div>
      </header>
      <p role="status" className={`mb-3 text-xs sm:hidden ${saveState === 'error' ? 'text-destructive' : 'text-muted-foreground'}`}>{saveLabel[saveState]}</p>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-5 max-w-full justify-start overflow-x-auto">{tabs.map((t) => <TabsTrigger key={t} value={t}>{t}</TabsTrigger>)}</TabsList>
        <TabsContent value="Build"><BuildTab agentId={initial.id} config={config} change={change} /></TabsContent>
        <TabsContent value="Train"><TrainTab agentId={initial.id} config={config} change={change} /></TabsContent>
        <TabsContent value="Integrations"><IntegrationsTab status={status} /></TabsContent>
        <TabsContent value="Tools"><ToolsTab agentId={initial.id} /></TabsContent>
        <TabsContent value="Publish"><PublishTab agentId={initial.id} name={name} config={config} change={change} status={status} unpublished={unpublished} busy={busy} versions={versions} onPublish={onPublish} onOffline={onOffline} onRestore={onRestore} /></TabsContent>
      </Tabs>
    </div>
  );
}
