import { useRef, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { Plus, RefreshCw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { importWebsite } from '@/lib/business-agents.functions';
import type { Faq, KnowledgeSource } from '@/lib/agent-config';
import { BusinessChat } from '../BusinessChat';
import { Field, Pill, type EditorProps } from './fields';

const MAX_TEXT = 20000;

export function TrainTab({ agentId, config, change }: EditorProps & { agentId: string }) {
  const importPage = useServerFn(importWebsite);
  const [url, setUrl] = useState('');
  const [pending, setPending] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [bulk, setBulk] = useState('');
  const [chatKey, setChatKey] = useState(0);
  const sources = config.sources;
  const faqs = config.faqs;
  // An import finishes later, so it reads the sources as they are at that moment.
  const latest = useRef(config);
  latest.current = config;
  const room = sources.length + pending.length < 15;

  const fetchSource = async (address: string, replaceId?: string) => {
    setPending((p) => [...p, address]);
    try {
      const result = await importPage({ data: { url: address } });
      const next: KnowledgeSource = result.ok
        ? { id: replaceId ?? crypto.randomUUID(), type: 'url', title: address, content: result.content, status: 'ready', error: '' }
        : { id: replaceId ?? crypto.randomUUID(), type: 'url', title: address, content: '', status: 'failed', error: result.error };
      change('sources', replaceId ? latest.current.sources.map((s) => (s.id === replaceId ? next : s)) : [...latest.current.sources, next]);
      if (!result.ok) toast.error(result.error);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Import failed');
    } finally {
      setPending((p) => p.filter((x) => x !== address));
    }
  };
  const addText = (name: string, content: string, type: 'text' | 'file') => {
    if (!content.trim()) return;
    change('sources', [...sources, { id: crypto.randomUUID(), type, title: name.trim() || 'Untitled note', content: content.slice(0, MAX_TEXT), status: 'ready', error: '' }]);
  };
  const setFaq = (id: string, patch: Partial<Faq>) => change('faqs', faqs.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  const addFaq = (question = '', answer = '') => {
    if (faqs.length >= 100) { toast.error('You can keep up to 100 FAQs.'); return; }
    change('faqs', [...faqs, { id: crypto.randomUUID(), question: question.slice(0, 500), answer: answer.slice(0, 4000), category: '', enabled: true }]);
  };
  const importBulk = () => {
    const rows = bulk.split('\n').map((line) => line.split('|').map((part) => part.trim())).filter((parts) => parts[0] && parts[1]);
    if (!rows.length) { toast.error('Use one "Question | Answer" pair per line.'); return; }
    change('faqs', [...faqs, ...rows.map((parts) => ({ id: crypto.randomUUID(), question: (parts[0] ?? '').slice(0, 500), answer: (parts[1] ?? '').slice(0, 4000), category: parts[2] ?? '', enabled: true }))].slice(0, 100));
    setBulk('');
    toast.success(`${rows.length} FAQ${rows.length === 1 ? '' : 's'} added.`);
  };

  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className="min-w-0 space-y-3">
        <section className="card-surface soft-fields animate-in-up space-y-4 p-4 sm:p-5">
          <div><h2 className="text-[13px] font-semibold">Knowledge sources</h2><p className="mt-1 text-xs text-muted-foreground">Your agent answers only from what you add here. PDF import is not available yet.</p></div>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (url.trim() && room) { void fetchSource(url.trim()); setUrl(''); } }}>
            <Input aria-label="Web page address" placeholder="https://your-business.com/faq" value={url} onChange={(e) => setUrl(e.target.value)} />
            <Button className="rounded-full" type="submit" variant="secondary" disabled={!url.trim() || !room}>Import page</Button>
          </form>
          <ul className="divide-y divide-border rounded-xl border border-border">
            {sources.map((s) => (
              <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3">
                <div className="min-w-0"><p className="truncate text-sm font-medium">{s.title}</p><p className="truncate text-xs text-muted-foreground">{s.status === 'failed' ? s.error : `${s.type === 'url' ? 'Web page' : s.type === 'file' ? 'File' : 'Note'} · ${s.content.length.toLocaleString()} characters`}</p></div>
                <div className="flex items-center gap-1">
                  <Pill tone={s.status === 'ready' ? 'ok' : 'bad'}>{s.status === 'ready' ? 'Ready' : 'Failed'}</Pill>
                  {s.type === 'url' && <Button className="rounded-full" variant="ghost" size="icon" aria-label={`Re-import ${s.title}`} disabled={pending.includes(s.title)} onClick={() => void fetchSource(s.title, s.id)}><RefreshCw /></Button>}
                  <Button className="rounded-full" variant="ghost" size="icon" aria-label={`Remove ${s.title}`} onClick={() => change('sources', sources.filter((x) => x.id !== s.id))}><Trash2 /></Button>
                </div>
              </li>
            ))}
            {pending.map((p) => <li key={p} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3"><p className="truncate text-sm">{p}</p><Pill tone="warn">Processing</Pill></li>)}
            {!sources.length && !pending.length && <li className="p-4 text-sm text-muted-foreground">No sources yet. Import a page from your website or add a note below.</li>}
          </ul>
          <div className="space-y-2 rounded-xl border border-border p-4">
            <Field label="Add a note"><Input placeholder="Title, e.g. Opening hours" value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
            <Textarea aria-label="Note text" rows={4} placeholder="Paste business information, policies or prices…" value={text} onChange={(e) => setText(e.target.value)} />
            <div className="flex flex-wrap items-center gap-3">
              <Button className="rounded-full" variant="secondary" size="sm" disabled={!text.trim() || !room} onClick={() => { addText(title, text, 'text'); setTitle(''); setText(''); }}>Add note</Button>
              <label className="cursor-pointer text-xs font-medium text-violet hover:underline focus-within:underline has-disabled:cursor-not-allowed has-disabled:opacity-50">or upload a .txt / .md file<input type="file" accept=".txt,.md,text/plain" className="sr-only" disabled={!room} onChange={async (e) => { const file = e.target.files?.[0]; if (file) addText(file.name, await file.text(), 'file'); e.target.value = ''; }} /></label>
            </div>
          </div>
        </section>

        <section className="card-surface soft-fields animate-in-up space-y-4 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3"><div><h2 className="text-[13px] font-semibold">FAQs</h2><p className="mt-1 text-xs text-muted-foreground">Switched-off FAQs are kept but not used in answers.</p></div><Button className="rounded-full" variant="secondary" size="sm" onClick={() => addFaq()}><Plus />Add FAQ</Button></div>
          {faqs.map((f, i) => (
            <div key={f.id} className="space-y-2 rounded-xl border border-border p-4">
              <div className="flex items-center gap-2">
                <Input aria-label={`Question ${i + 1}`} placeholder="Question" value={f.question} onChange={(e) => setFaq(f.id, { question: e.target.value })} />
                <Switch aria-label={`Use FAQ ${i + 1} in answers`} checked={f.enabled} onCheckedChange={(v) => setFaq(f.id, { enabled: v })} />
                <Button className="rounded-full" variant="ghost" size="icon" aria-label={`Delete FAQ ${i + 1}`} onClick={() => change('faqs', faqs.filter((x) => x.id !== f.id))}><Trash2 /></Button>
              </div>
              <Textarea aria-label={`Answer ${i + 1}`} rows={2} placeholder="Answer" value={f.answer} onChange={(e) => setFaq(f.id, { answer: e.target.value })} />
              <Input aria-label={`Category ${i + 1}`} className="max-w-48" placeholder="Category (optional)" value={f.category} onChange={(e) => setFaq(f.id, { category: e.target.value })} />
            </div>
          ))}
          {!faqs.length && <p className="text-sm text-muted-foreground">No FAQs yet.</p>}
          <details className="rounded-xl border border-border p-4"><summary className="cursor-pointer text-xs font-medium">Add several at once</summary>
            <Textarea className="mt-3" aria-label="Bulk FAQs" rows={4} placeholder={'Do you deliver? | Yes, within 10 km.\nWhat are your hours? | 9am–6pm, Monday to Saturday.'} value={bulk} onChange={(e) => setBulk(e.target.value)} />
            <Button className="mt-2" variant="secondary" size="sm" onClick={importBulk}>Add FAQs</Button>
          </details>
        </section>

        <section className="card-surface soft-fields animate-in-up space-y-4 p-4 sm:p-5">
          <h2 className="text-[13px] font-semibold">Extra business notes</h2>
          <Textarea aria-label="Extra business notes" rows={5} value={config.knowledge} onChange={(e) => change('knowledge', e.target.value)} />
        </section>
      </div>

      <section aria-label="Live training" className="card-surface animate-in-up min-w-0 space-y-3 p-4 xl:sticky xl:top-3 xl:self-start">
        <div className="flex items-center justify-between gap-3"><div><h2 className="text-[13px] font-semibold">Live training</h2><p className="mt-1 text-xs text-muted-foreground">Ask a question, then save a good answer as an FAQ or correct a wrong one.</p></div><Button className="rounded-full" variant="ghost" size="sm" onClick={() => setChatKey((k) => k + 1)}>Reset</Button></div>
        <div className="h-[560px] overflow-hidden rounded-xl border border-border">
          <BusinessChat key={chatKey} id={agentId} config={{ ...config, leadCapture: { ...config.leadCapture, enabled: false } }} draft={config} test onTrain={(question, answer, correct) => {
            addFaq(question, correct ? answer : '');
            toast.success(correct ? 'Saved as an FAQ.' : 'Added to FAQs — write the right answer there.');
          }} />
        </div>
      </section>
    </div>
  );
}
