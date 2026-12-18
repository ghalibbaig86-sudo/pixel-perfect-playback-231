import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { leadFields, type AgentConfig } from '@/lib/agent-config';
import { PreviewCanvas } from './PreviewCanvas';
import { Field, Segmented, type EditorProps } from './fields';

const sections = ['Identity', 'Appearance', 'Greeting', 'Behavior', 'Lead capture'] as const;
const colors = [['color', 'Header and launcher'], ['background', 'Chat background'], ['textColor', 'Text'], ['bubbleColor', 'Visitor message bubble']] as const;
const sliders = [['width', 'Chat width', 280, 520], ['height', 'Chat height', 360, 760], ['radius', 'Corner roundness', 0, 24]] as const;
const launcherSizes = [{ value: '44', label: 'Small' }, { value: '56', label: 'Medium' }, { value: '72', label: 'Large' }] as const;
const tones = ['Professional', 'Friendly', 'Casual', 'Formal'];
const roles = [{ value: 'support', label: 'Support' }, { value: 'sales', label: 'Sales' }, { value: 'leads', label: 'Leads' }, { value: 'booking', label: 'Booking' }] as const;
const lengths = [{ value: 'short', label: 'Short' }, { value: 'medium', label: 'Medium' }, { value: 'detailed', label: 'Detailed' }] as const;
const modes = [{ value: 'off', label: 'Off' }, { value: 'optional', label: 'Optional' }, { value: 'required', label: 'Required' }] as const;
const leadLabels = { name: 'Name', email: 'Email', phone: 'Phone', company: 'Company' } as const;

export function BuildTab({ agentId, config, change }: EditorProps & { agentId: string }) {
  const [section, setSection] = useState<(typeof sections)[number]>('Identity');
  const text = (label: string, key: 'business' | 'website' | 'language' | 'contact', hint?: string) => (
    <Field label={label} {...(hint ? { hint } : {})}><Input value={config[key]} onChange={(e) => change(key, e.target.value)} /></Field>
  );
  const area = (label: string, key: 'welcome' | 'questions' | 'instructions' | 'guardrails' | 'fallback', rows: number, hint?: string) => (
    <Field label={label} {...(hint ? { hint } : {})}><Textarea rows={rows} value={config[key]} onChange={(e) => change(key, e.target.value)} /></Field>
  );
  const launcherValue = String([44, 56, 72].reduce((a, b) => (Math.abs(b - config.launcher) < Math.abs(a - config.launcher) ? b : a)));
  const setLead = (patch: Partial<AgentConfig['leadCapture']>) => change('leadCapture', { ...config.leadCapture, ...patch });

  return (
    <div className="grid gap-6 xl:grid-cols-[210px_420px_minmax(0,1fr)]">
      <nav aria-label="Build sections" className="flex gap-1 overflow-x-auto xl:flex-col">
        {sections.map((s) => (
          <Button key={s} variant="ghost" aria-current={section === s ? 'page' : undefined} className={`shrink-0 justify-start ${section === s ? 'bg-lavender text-violet' : ''}`} onClick={() => setSection(s)}>{s}</Button>
        ))}
      </nav>

      <section className="min-w-0 space-y-5">
        <h2 className="text-sm font-semibold">{section}</h2>
        {section === 'Identity' && (
          <>
            {text('Business name', 'business', 'Shown at the top of the chat.')}
            {text('Website', 'website')}
            <Field label="Logo or avatar" hint="Square image, up to 250 KB.">
              <div className="flex items-center gap-3">
                {config.avatar && <img src={config.avatar} alt="Current avatar" className="size-12 rounded-full object-cover" />}
                <input type="file" accept="image/png,image/jpeg,image/webp" className="text-xs" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 250_000) { toast.error('Choose an image smaller than 250 KB.'); return; }
                  const reader = new FileReader();
                  reader.onload = () => change('avatar', String(reader.result));
                  reader.readAsDataURL(file);
                }} />
              </div>
            </Field>
            {config.avatar && <Button variant="outline" size="sm" onClick={() => change('avatar', '')}>Remove image</Button>}
          </>
        )}
        {section === 'Appearance' && (
          <>
            {colors.map(([key, label]) => (
              <label key={key} className="flex items-center justify-between gap-3 text-xs font-medium">{label}
                <input type="color" value={config[key]} onChange={(e) => change(key, e.target.value)} className="h-8 w-12 cursor-pointer" />
              </label>
            ))}
            <div className="space-y-1.5 text-xs font-medium"><p>Launcher size</p><Segmented label="Launcher size" value={launcherValue} options={launcherSizes} onChange={(v) => change('launcher', Number(v))} /></div>
            <div className="space-y-1.5 text-xs font-medium"><p>Launcher position</p><Segmented label="Launcher position" value={config.position} options={[{ value: 'left', label: 'Bottom left' }, { value: 'right', label: 'Bottom right' }] as const} onChange={(v) => change('position', v)} /></div>
            {sliders.map(([key, label, min, max]) => (
              <label key={key} className="block text-xs font-medium">{label} · {config[key]}px
                <input type="range" className="mt-2 w-full accent-primary" min={min} max={max} value={config[key]} onChange={(e) => change(key, Number(e.target.value))} />
              </label>
            ))}
            <label className="flex items-center justify-between gap-3 text-xs font-medium">Pulse the launcher to draw attention<Switch checked={config.pulse} onCheckedChange={(v) => change('pulse', v)} /></label>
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
            <div className="space-y-1.5 text-xs font-medium"><p>Agent role</p><Segmented label="Agent role" value={config.role} options={roles} onChange={(v) => change('role', v)} /></div>
            <Field label="Tone">
              <Input value={config.tone} onChange={(e) => change('tone', e.target.value)} />
              <span className="flex flex-wrap gap-1">{tones.map((t) => <Button key={t} type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={() => change('tone', t)}>{t}</Button>)}</span>
            </Field>
            <div className="space-y-1.5 text-xs font-medium"><p>Reply length</p><Segmented label="Reply length" value={config.responseLength} options={lengths} onChange={(v) => change('responseLength', v)} /></div>
            {text('Language', 'language')}
            {area('Instructions', 'instructions', 6, 'What the agent should do for your customers.')}
            {area('Rules it must always follow', 'guardrails', 4, 'For example: never discuss competitors; never offer discounts.')}
            {area('Fallback reply', 'fallback', 2, 'Used when your knowledge does not cover the question.')}
            {text('Team contact for handoff', 'contact', 'An email, phone number or link the agent can share.')}
          </>
        )}
        {section === 'Lead capture' && (
          <>
            <label className="flex items-center justify-between gap-3 text-xs font-medium">Ask for contact details before the chat starts<Switch checked={config.leadCapture.enabled} onCheckedChange={(v) => setLead({ enabled: v })} /></label>
            {config.leadCapture.enabled && (
              <>
                {leadFields.map((f) => (
                  <div key={f} className="flex items-center justify-between gap-3 text-xs font-medium"><span>{leadLabels[f]}</span><Segmented label={leadLabels[f]} value={config.leadCapture[f]} options={modes} onChange={(v) => setLead({ [f]: v })} /></div>
                ))}
                <Field label="Privacy note"><Textarea rows={2} value={config.leadCapture.privacy} onChange={(e) => setLead({ privacy: e.target.value })} /></Field>
                <p className="text-xs text-muted-foreground">Captured details appear under Tools once the agent is live. Test chats in the builder never save them.</p>
              </>
            )}
          </>
        )}
      </section>

      <PreviewCanvas agentId={agentId} config={config} />
    </div>
  );
}
