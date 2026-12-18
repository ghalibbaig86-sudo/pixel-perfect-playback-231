import { useState } from 'react';
import { toast } from 'sonner';
import { ImagePlus, MessageSquareText, Palette, SlidersHorizontal, Store, UserPlus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { leadFields, type AgentConfig } from '@/lib/agent-config';
import { cn } from '@/lib/utils';
import { PreviewCanvas } from './PreviewCanvas';
import { Field, Panel, Segmented, softRow, type EditorProps } from './fields';

const sections = [
  { id: 'Identity', icon: Store, hint: 'Who the agent speaks for.' },
  { id: 'Appearance', icon: Palette, hint: 'Colours, size and where the chat button sits.' },
  { id: 'Greeting', icon: MessageSquareText, hint: 'The first thing every visitor reads.' },
  { id: 'Behavior', icon: SlidersHorizontal, hint: 'How the agent talks and what it must never do.' },
  { id: 'Lead capture', icon: UserPlus, hint: 'Collect contact details before a chat starts.' },
] as const;
type Section = (typeof sections)[number]['id'];
const colors = [['color', 'Header and launcher'], ['background', 'Chat background'], ['textColor', 'Text'], ['bubbleColor', 'Visitor message bubble']] as const;
const sliders = [['width', 'Chat width', 280, 520], ['height', 'Chat height', 360, 760], ['radius', 'Corner roundness', 0, 24]] as const;
const launcherSizes = [{ value: '44', label: 'Small' }, { value: '56', label: 'Medium' }, { value: '72', label: 'Large' }] as const;
const tones = ['Professional', 'Friendly', 'Casual', 'Formal'];
const roles = [{ value: 'support', label: 'Support' }, { value: 'sales', label: 'Sales' }, { value: 'leads', label: 'Leads' }, { value: 'booking', label: 'Booking' }] as const;
const lengths = [{ value: 'short', label: 'Short' }, { value: 'medium', label: 'Medium' }, { value: 'detailed', label: 'Detailed' }] as const;
const modes = [{ value: 'off', label: 'Off' }, { value: 'optional', label: 'Optional' }, { value: 'required', label: 'Required' }] as const;
const leadLabels = { name: 'Name', email: 'Email', phone: 'Phone', company: 'Company' } as const;
const group = 'space-y-1.5 text-xs font-medium';

export function BuildTab({ agentId, config, change }: EditorProps & { agentId: string }) {
  const [section, setSection] = useState<Section>('Identity');
  const text = (label: string, key: 'business' | 'website' | 'language' | 'contact', hint?: string) => (
    <Field label={label} {...(hint ? { hint } : {})}><Input value={config[key]} onChange={(e) => change(key, e.target.value)} /></Field>
  );
  const area = (label: string, key: 'welcome' | 'questions' | 'instructions' | 'guardrails' | 'fallback', rows: number, hint?: string) => (
    <Field label={label} {...(hint ? { hint } : {})}><Textarea rows={rows} value={config[key]} onChange={(e) => change(key, e.target.value)} /></Field>
  );
  const launcherValue = String([44, 56, 72].reduce((a, b) => (Math.abs(b - config.launcher) < Math.abs(a - config.launcher) ? b : a)));
  const setLead = (patch: Partial<AgentConfig['leadCapture']>) => change('leadCapture', { ...config.leadCapture, ...patch });
  const hint = sections.find((s) => s.id === section)?.hint ?? '';

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:items-start xl:grid-cols-[190px_400px_minmax(0,1fr)]">
      <nav aria-label="Build sections" className="card-surface animate-in-up flex gap-1 overflow-x-auto p-1.5 lg:col-span-2 xl:col-span-1 xl:flex-col">
        {sections.map((s) => (
          <button key={s.id} type="button" aria-current={section === s.id ? 'page' : undefined} onClick={() => setSection(s.id)} className={cn('flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition-colors', section === s.id ? 'bg-lavender text-violet' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>
            <s.icon className="size-4 shrink-0" />{s.id}
          </button>
        ))}
      </nav>

      <Panel key={section} title={section} hint={hint}>
        <div className="space-y-4">
          {section === 'Identity' && (
            <>
              {text('Business name', 'business', 'Shown at the top of the chat.')}
              {text('Website', 'website')}
              <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-background p-3">
                {config.avatar ? <img src={config.avatar} alt="Current avatar" className="size-12 rounded-full object-cover" /> : <span className="thumb-violet grid size-12 place-items-center rounded-full text-violet"><ImagePlus className="size-5" /></span>}
                <div className="min-w-0"><p className="text-xs font-medium">Logo or avatar</p><p className="text-[11px] text-muted-foreground">Square image, up to 250 KB.</p></div>
                <div className="flex items-center gap-1">
                  <label className="cursor-pointer rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-ink-foreground hover:opacity-90 focus-within:ring-2 focus-within:ring-ring">
                    {config.avatar ? 'Change' : 'Upload'}
                    <input type="file" aria-label="Logo or avatar" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.size > 250_000) { toast.error('Choose an image smaller than 250 KB.'); return; }
                      const reader = new FileReader();
                      reader.onload = () => change('avatar', String(reader.result));
                      reader.readAsDataURL(file);
                    }} />
                  </label>
                  {config.avatar && <Button variant="ghost" size="icon" className="rounded-full" aria-label="Remove image" onClick={() => change('avatar', '')}><X /></Button>}
                </div>
              </div>
            </>
          )}
          {section === 'Appearance' && (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                {colors.map(([key, label]) => (
                  <label key={key} className="flex cursor-pointer items-center gap-3 rounded-xl bg-background p-2.5 text-xs font-medium">
                    <span className="relative size-8 shrink-0 overflow-hidden rounded-full ring-2 ring-card" style={{ boxShadow: 'var(--shadow-card)' }}>
                      <input type="color" value={config[key]} onChange={(e) => change(key, e.target.value)} className="absolute -inset-2 size-12 cursor-pointer" />
                    </span>
                    <span className="min-w-0"><span className="block truncate">{label}</span><span className="block text-[11px] font-normal uppercase text-muted-foreground">{config[key]}</span></span>
                  </label>
                ))}
              </div>
              <div className={group}><p>Launcher size</p><Segmented label="Launcher size" value={launcherValue} options={launcherSizes} onChange={(v) => change('launcher', Number(v))} /></div>
              <div className={group}><p>Launcher position</p><Segmented label="Launcher position" value={config.position} options={[{ value: 'left', label: 'Bottom left' }, { value: 'right', label: 'Bottom right' }] as const} onChange={(v) => change('position', v)} /></div>
              {sliders.map(([key, label, min, max]) => (
                <label key={key} className="block rounded-xl bg-background px-3 py-2.5 text-xs font-medium">
                  <span className="flex justify-between gap-3"><span>{label}</span><span className="font-normal text-muted-foreground">{config[key]}px</span></span>
                  <input type="range" className="mt-2 w-full accent-violet" min={min} max={max} value={config[key]} onChange={(e) => change(key, Number(e.target.value))} />
                </label>
              ))}
              <label className={softRow}>Pulse the launcher to draw attention<Switch checked={config.pulse} onCheckedChange={(v) => change('pulse', v)} /></label>
            </>
          )}
          {section === 'Greeting' && (
            <>
              {area('Welcome message', 'welcome', 3, 'The first message every visitor sees.')}
              {area('Quick replies (one per line)', 'questions', 5, 'Up to four are shown as buttons before the first message.')}
            </>
          )}
          {section === 'Behavior' && (
            <>
              <div className={group}><p>Agent role</p><Segmented label="Agent role" value={config.role} options={roles} onChange={(v) => change('role', v)} /></div>
              <div className="space-y-2">
                <Field label="Tone"><Input value={config.tone} onChange={(e) => change('tone', e.target.value)} /></Field>
                <div className="flex flex-wrap gap-1.5">{tones.map((t) => <button key={t} type="button" aria-pressed={config.tone === t} onClick={() => change('tone', t)} className={cn('cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-colors', config.tone === t ? 'bg-lavender text-violet' : 'bg-background text-muted-foreground hover:text-foreground')}>{t}</button>)}</div>
              </div>
              <div className={group}><p>Reply length</p><Segmented label="Reply length" value={config.responseLength} options={lengths} onChange={(v) => change('responseLength', v)} /></div>
              {text('Language', 'language')}
              {area('Instructions', 'instructions', 6, 'What the agent should do for your customers.')}
              {area('Rules it must always follow', 'guardrails', 4, 'For example: never discuss competitors; never offer discounts.')}
              {area('Fallback reply', 'fallback', 2, 'Used when your knowledge does not cover the question.')}
              {text('Team contact for handoff', 'contact', 'An email, phone number or link the agent can share.')}
            </>
          )}
          {section === 'Lead capture' && (
            <>
              <label className={softRow}>Ask for contact details before the chat starts<Switch checked={config.leadCapture.enabled} onCheckedChange={(v) => setLead({ enabled: v })} /></label>
              {config.leadCapture.enabled && (
                <>
                  {leadFields.map((f) => (
                    <div key={f} className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium"><span>{leadLabels[f]}</span><Segmented label={leadLabels[f]} value={config.leadCapture[f]} options={modes} onChange={(v) => setLead({ [f]: v })} /></div>
                  ))}
                  <Field label="Privacy note"><Textarea rows={2} value={config.leadCapture.privacy} onChange={(e) => setLead({ privacy: e.target.value })} /></Field>
                  <p className="rounded-xl bg-lavender p-3 text-xs leading-relaxed text-foreground">Captured details appear under Tools once the agent is live. Test chats in the builder never save them.</p>
                </>
              )}
            </>
          )}
        </div>
      </Panel>

      <PreviewCanvas agentId={agentId} config={config} />
    </div>
  );
}
