import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useNavigate } from '@tanstack/react-router';
import { CalendarCheck, Camera, Globe, Headphones, Smartphone, Sparkles, TrendingUp, UserPlus, type LucideIcon } from 'lucide-react';
import mascot from '@/assets/core-agent.png';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { proposeAgent } from '@/lib/agent-proposal.functions';
import { saveAgent } from '@/lib/business-agents.functions';
import { defaultConfig, readConfig, type AgentConfig } from '@/lib/agent-config';
import { agentTemplates } from '@/lib/agent-templates';
import { Field, inkPill } from './builder/fields';

const steps = [
  { title: 'Identity', heading: 'Who is this agent for?', tip: 'Pick the job closest to what you need. You can change every detail later in the builder.' },
  { title: 'Knowledge', heading: 'What should it know?', tip: 'Paste prices, opening hours and policies. The agent only answers from what you give it.' },
  { title: 'Channel', heading: 'Where will customers chat?', tip: 'The website chat works today. WhatsApp and Instagram are previews for now.' },
  { title: 'Review', heading: 'Ready to create your draft', tip: 'Nothing goes live yet. You will preview and publish from the builder.' },
] as const;
const roleIcons: Record<string, LucideIcon> = { support: Headphones, sales: TrendingUp, leads: UserPlus, booking: CalendarCheck };
const channelChoices = [
  { id: 'website', icon: Globe, title: 'Website widget', note: 'Ready to install after you publish.' },
  { id: 'whatsapp', icon: Smartphone, title: 'WhatsApp', note: 'Preview only for now — connecting comes later.' },
  { id: 'instagram', icon: Camera, title: 'Instagram', note: 'Preview only for now — connecting comes later.' },
] as const;
const card = (active: boolean) => `flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 text-left transition-colors ${active ? 'border-lavender-strong bg-lavender' : 'border-transparent bg-background hover:border-lavender'}`;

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

  const current = steps[step] ?? steps[0];
  const chip = (active: boolean) => cn('grid size-9 shrink-0 place-items-center rounded-xl', active ? 'bg-card text-violet' : 'thumb-violet text-violet');

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
      <section aria-label="Create agent" className="card-surface soft-fields animate-in-up min-w-0 p-5 sm:p-6">
        <ol className="mb-6 grid grid-cols-4 gap-2">
          {steps.map((s, i) => (
            <li key={s.title} aria-current={i === step ? 'step' : undefined} className="min-w-0">
              <span className={cn('block h-1.5 rounded-full transition-colors', i <= step ? 'bg-primary' : 'bg-muted')} />
              <span className={cn('mt-2 block truncate text-[11px] font-medium', i === step ? 'text-foreground' : 'text-muted-foreground')}>{i + 1}. {s.title}</span>
            </li>
          ))}
        </ol>
        <h2 className="mb-4 text-base font-semibold tracking-tight">{current.heading}</h2>

        {step === 0 && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Agent name"><Input autoFocus placeholder="e.g. Website helper" value={name} onChange={(e) => setName(e.target.value)} /></Field>
              <Field label="Business name"><Input value={business} onChange={(e) => setBusiness(e.target.value)} /></Field>
            </div>
            <Field label="Website (optional)"><Input placeholder="https://" value={website} onChange={(e) => setWebsite(e.target.value)} /></Field>
            <p className="text-xs font-medium">What should this agent do?</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {agentTemplates.map((t) => {
                const Icon = roleIcons[t.id] ?? Sparkles;
                return <button key={t.id} type="button" aria-pressed={role === t.id} className={card(role === t.id)} onClick={() => { setRole(t.id); setAi({}); }}><span className={chip(role === t.id)}><Icon className="size-4" /></span><span className="min-w-0"><span className="block text-[13px] font-semibold">{t.title}</span><span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{t.summary}</span></span></button>;
              })}
            </div>
          </div>
        )}
        {step === 1 && (
          <div className="space-y-4">
            <Field label="What should the agent know about your business?" hint="Services, prices, opening hours, policies. You can add web pages and FAQs later in Train."><Textarea autoFocus rows={8} value={knowledge} onChange={(e) => setKnowledge(e.target.value)} /></Field>
            <Field label="Team contact for handoff (optional)"><Input placeholder="support@your-business.com" value={contact} onChange={(e) => setContact(e.target.value)} /></Field>
            <Button variant="secondary" className="rounded-full bg-lavender text-violet hover:bg-lavender-strong/60" disabled={busy || !knowledge.trim()} onClick={() => void draftWithAi()}><Sparkles />{busy ? 'Writing…' : 'Write greeting and instructions with AI'}</Button>
          </div>
        )}
        {step === 2 && (
          <div className="grid gap-2 sm:grid-cols-3">
            {channelChoices.map((c) => <button key={c.id} type="button" aria-pressed={channel === c.id} className={cn(card(channel === c.id), 'sm:flex-col')} onClick={() => setChannel(c.id)}><span className={chip(channel === c.id)}><c.icon className="size-4" /></span><span className="min-w-0"><span className="block text-[13px] font-semibold">{c.title}</span><span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{c.note}</span></span></button>)}
          </div>
        )}
        {step === 3 && (
          <dl className="divide-y divide-border rounded-2xl bg-background px-4 text-[13px]">
            {[['Agent', name], ['Business', business], ['Role', template?.title ?? ''], ['Channel', channelChoices.find((c) => c.id === channel)?.title ?? ''], ['Welcome message', config.welcome], ['Instructions', config.instructions], ['Knowledge', knowledge.trim() ? `${knowledge.trim().length.toLocaleString()} characters` : 'None yet — add it in Train before publishing']].map(([k, v]) => (
              <div key={k} className="grid gap-1 py-3 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-4"><dt className="text-xs font-medium text-muted-foreground">{k}</dt><dd className="whitespace-pre-wrap">{v}</dd></div>
            ))}
          </dl>
        )}

        <div className="mt-6 flex justify-between gap-2">
          <Button variant="ghost" className="rounded-full" onClick={() => (step === 0 ? onCancel() : setStep(step - 1))}>{step === 0 ? 'Cancel' : 'Back'}</Button>
          {step < 3 ? <Button className={cn(inkPill, 'px-5')} disabled={!canNext} onClick={() => setStep(step + 1)}>Continue</Button> : <Button className={cn(inkPill, 'px-5')} disabled={busy} onClick={() => void create()}>{busy ? 'Creating…' : 'Create draft agent'}</Button>}
        </div>
      </section>

      <aside className="animate-in-up relative hidden overflow-hidden rounded-2xl bg-lavender p-5 lg:block" style={{ animationDelay: '80ms' }}>
        <p className="text-[11px] font-medium text-violet">Step {step + 1} of {steps.length}</p>
        <p className="mt-2 text-[13px] font-semibold leading-snug">{current.title}</p>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{current.tip}</p>
        <img src={mascot} alt="" width={816} height={816} className="animate-float pointer-events-none mx-auto mt-4 size-40" />
      </aside>
    </div>
  );
}
