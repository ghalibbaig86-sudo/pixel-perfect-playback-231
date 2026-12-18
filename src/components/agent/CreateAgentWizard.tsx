import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useNavigate } from '@tanstack/react-router';
import { Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { proposeAgent } from '@/lib/agent-proposal.functions';
import { saveAgent } from '@/lib/business-agents.functions';
import { defaultConfig, readConfig, type AgentConfig } from '@/lib/agent-config';
import { agentTemplates } from '@/lib/agent-templates';
import { Field } from './builder/fields';

const steps = ['Identity', 'Knowledge', 'Channel', 'Review'] as const;
const channelChoices = [
  { id: 'website', title: 'Website widget', note: 'Ready to install after you publish.' },
  { id: 'whatsapp', title: 'WhatsApp', note: 'Preview only for now — connecting comes later.' },
  { id: 'instagram', title: 'Instagram', note: 'Preview only for now — connecting comes later.' },
] as const;
const card = (active: boolean) => `cursor-pointer rounded-lg border p-4 text-left transition-colors ${active ? 'border-violet bg-lavender' : 'border-border bg-card hover:border-lavender-strong'}`;

export function CreateAgentWizard({ onCancel }: { onCancel: () => void }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [website, setWebsite] = useState('');
  const [role, setRole] = useState<AgentConfig['role']>('support');
  const [knowledge, setKnowledge] = useState('');
  const [contact, setContact] = useState('');
  const [channel, setChannel] = useState<AgentConfig['primaryChannel']>('website');
  const [ai, setAi] = useState<Partial<AgentConfig>>({});
  const [busy, setBusy] = useState(false);
  const propose = useServerFn(proposeAgent), save = useServerFn(saveAgent), navigate = useNavigate();
  const template = agentTemplates.find((t) => t.id === role);
  const config = readConfig({ ...defaultConfig, ...template?.preset, ...ai, business, website, knowledge, contact, primaryChannel: channel });
  const canNext = step === 0 ? name.trim() && business.trim() : true;

  const draftWithAi = async () => {
    setBusy(true);
    try {
      const p = await propose({ data: { name: business, brief: `Role: ${template?.title}\n${knowledge}` } });
      setAi({ welcome: p.welcome, instructions: p.instructions, questions: p.questions, tone: p.tone, language: p.language });
      toast.success('Greeting and instructions drafted. Review them in the last step.');
    } catch (e) { toast.error(e instanceof Error ? e.message : 'The draft could not be written.'); } finally { setBusy(false); }
  };
  const create = async () => {
    setBusy(true);
    try {
      const agent = await save({ data: { name: name.trim(), config } });
      await navigate({ to: '/agent/$agentId', params: { agentId: agent.id } });
    } catch (e) { toast.error(e instanceof Error ? e.message : 'The agent could not be created.'); setBusy(false); }
  };

  return (
    <section aria-label="Create agent" className="max-w-3xl rounded-lg bg-card p-5 sm:p-6">
      <ol className="mb-6 flex flex-wrap gap-2 text-xs">
        {steps.map((s, i) => <li key={s} aria-current={i === step ? 'step' : undefined} className={`rounded-full px-3 py-1 font-medium ${i === step ? 'bg-primary text-primary-foreground' : i < step ? 'bg-lavender text-violet' : 'bg-muted text-muted-foreground'}`}>{i + 1}. {s}</li>)}
      </ol>

      {step === 0 && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Agent name"><Input autoFocus placeholder="e.g. Website helper" value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="Business name"><Input value={business} onChange={(e) => setBusiness(e.target.value)} /></Field>
          </div>
          <Field label="Website (optional)"><Input placeholder="https://" value={website} onChange={(e) => setWebsite(e.target.value)} /></Field>
          <p className="text-xs font-medium">What should this agent do?</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {agentTemplates.map((t) => <button key={t.id} type="button" aria-pressed={role === t.id} className={card(role === t.id)} onClick={() => { setRole(t.id); setAi({}); }}><span className="block text-sm font-semibold">{t.title}</span><span className="mt-1 block text-xs text-muted-foreground">{t.summary}</span></button>)}
          </div>
        </div>
      )}
      {step === 1 && (
        <div className="space-y-4">
          <Field label="What should the agent know about your business?" hint="Services, prices, opening hours, policies. You can add web pages and FAQs later in Train."><Textarea autoFocus rows={8} value={knowledge} onChange={(e) => setKnowledge(e.target.value)} /></Field>
          <Field label="Team contact for handoff (optional)"><Input placeholder="support@your-business.com" value={contact} onChange={(e) => setContact(e.target.value)} /></Field>
          <Button variant="secondary" disabled={busy || !knowledge.trim()} onClick={() => void draftWithAi()}><Sparkles />{busy ? 'Writing…' : 'Write greeting and instructions with AI'}</Button>
        </div>
      )}
      {step === 2 && (
        <div className="grid gap-3 sm:grid-cols-3">
          {channelChoices.map((c) => <button key={c.id} type="button" aria-pressed={channel === c.id} className={card(channel === c.id)} onClick={() => setChannel(c.id)}><span className="block text-sm font-semibold">{c.title}</span><span className="mt-1 block text-xs text-muted-foreground">{c.note}</span></button>)}
        </div>
      )}
      {step === 3 && (
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[160px_minmax(0,1fr)]">
          {[['Agent', name], ['Business', business], ['Role', template?.title ?? ''], ['Channel', channelChoices.find((c) => c.id === channel)?.title ?? ''], ['Welcome message', config.welcome], ['Instructions', config.instructions], ['Knowledge', knowledge.trim() ? `${knowledge.trim().length.toLocaleString()} characters` : 'None yet — add it in Train before publishing']].map(([k, v]) => (
            <div key={k} className="contents"><dt className="text-xs font-medium text-muted-foreground">{k}</dt><dd className="whitespace-pre-wrap">{v}</dd></div>
          ))}
        </dl>
      )}

      <div className="mt-6 flex justify-between gap-2">
        <Button variant="ghost" onClick={() => (step === 0 ? onCancel() : setStep(step - 1))}>{step === 0 ? 'Cancel' : 'Back'}</Button>
        {step < 3 ? <Button disabled={!canNext} onClick={() => setStep(step + 1)}>Continue</Button> : <Button disabled={busy} onClick={() => void create()}>{busy ? 'Creating…' : 'Create draft agent'}</Button>}
      </div>
    </section>
  );
}
