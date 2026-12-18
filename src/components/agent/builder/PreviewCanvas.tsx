import { useState } from 'react';
import { MessageCircle, Monitor, RotateCcw, Smartphone, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BusinessChat } from '../BusinessChat';
import { readableOn, type AgentConfig } from '@/lib/agent-config';
import type { Channel } from '@/lib/agent-prompt';
import { Segmented } from './fields';

const channels = [{ value: 'website', label: 'Website' }, { value: 'whatsapp', label: 'WhatsApp' }, { value: 'instagram', label: 'Instagram' }] as const;

/** Channel previews keep the agent's content and swap in that app's familiar colours. */
function skin(config: AgentConfig, channel: Channel): AgentConfig {
  if (channel === 'whatsapp') return { ...config, color: '#075E54', background: '#ECE5DD', textColor: '#111B21', bubbleColor: '#DCF8C6', leadCapture: { ...config.leadCapture, enabled: false } };
  if (channel === 'instagram') return { ...config, color: '#FFFFFF', background: '#FFFFFF', textColor: '#111111', bubbleColor: '#3797F0', leadCapture: { ...config.leadCapture, enabled: false } };
  return config;
}

export function PreviewCanvas({ agentId, config }: { agentId: string; config: AgentConfig }) {
  const [channel, setChannel] = useState<Channel>('website');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [url, setUrl] = useState('');
  const [reset, setReset] = useState(0);
  const [open, setOpen] = useState(true);
  const chat = <BusinessChat key={`${channel}-${reset}`} id={agentId} config={skin(config, channel)} draft={config} channel={channel} test />;
  const showSite = /^https:\/\/[^\s]+\.[^\s]+/.test(url);

  return (
    <section aria-label="Live preview" className="card-surface animate-in-up min-w-0 overflow-hidden">
      <div className="soft-fields flex flex-wrap items-center gap-2 border-b border-border p-3">
        <Segmented label="Preview channel" value={channel} options={channels} onChange={setChannel} />
        {channel === 'website' && (
          <div role="group" aria-label="Device" className="flex gap-1">
            <Button className="rounded-full" variant={device === 'desktop' ? 'secondary' : 'ghost'} size="icon" aria-label="Desktop preview" aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}><Monitor /></Button>
            <Button className="rounded-full" variant={device === 'mobile' ? 'secondary' : 'ghost'} size="icon" aria-label="Mobile preview" aria-pressed={device === 'mobile'} onClick={() => setDevice('mobile')}><Smartphone /></Button>
          </div>
        )}
        <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setReset((x) => x + 1)}><RotateCcw />Reset chat</Button>
        {channel === 'website' && <Input className="basis-full" aria-label="Website preview URL" placeholder="https://your-business.com — preview on your site" value={url} onChange={(e) => setUrl(e.target.value)} />}
      </div>

      {channel === 'website' ? (
        <div className="bg-lavender/50 p-3 sm:p-4">
          <div className={`relative mx-auto h-[640px] overflow-hidden rounded-xl bg-card shadow-sm ${device === 'mobile' ? 'max-w-[390px]' : ''}`}>
            {showSite ? (
              <>
                <iframe title="Website preview" src={url} sandbox="allow-scripts allow-forms" className="h-full w-full" />
                <p className="absolute left-2 top-2 max-w-[60%] rounded bg-card/90 px-2 py-1 text-[11px] text-muted-foreground">If the page stays blank, that site does not allow previews. Install the widget to test it there.</p>
              </>
            ) : (
              <div aria-hidden>
                <div className="flex h-9 items-center gap-1.5 border-b border-border px-3"><span className="size-2 rounded-full bg-blush" /><span className="size-2 rounded-full bg-lavender-strong" /><span className="size-2 rounded-full bg-mint" /><span className="ml-3 h-4 flex-1 rounded-full bg-muted" /></div>
                <div className="p-6">
                  <div className="mb-5 h-4 w-32 rounded-full bg-lavender" />
                  <div className="thumb-violet h-36 rounded-2xl" />
                  <div className="mt-4 grid grid-cols-3 gap-3">{[0, 1, 2].map((i) => <div key={i} className="h-24 rounded-xl bg-muted" />)}</div>
                </div>
              </div>
            )}
            {open && (
              <div className="absolute overflow-hidden border border-border shadow-lg" style={{ [config.position]: 12, bottom: config.launcher + 24, width: `min(${config.width}px, calc(100% - 24px))`, height: `min(${config.height}px, calc(100% - ${config.launcher + 36}px))`, borderRadius: config.radius }}>
                {chat}
              </div>
            )}
            <button type="button" aria-label={open ? 'Close chat' : 'Open chat'} aria-expanded={open} onClick={() => setOpen(!open)} className="absolute bottom-3 grid cursor-pointer place-items-center rounded-full shadow-md" style={{ [config.position]: 12, width: config.launcher, height: config.launcher, backgroundColor: config.color, color: readableOn(config.color) }}>
              {config.pulse && !open && <span className="absolute inset-0 animate-ping rounded-full opacity-40 motion-reduce:hidden" style={{ backgroundColor: config.color }} />}
              {open ? <X className="relative size-5" /> : <MessageCircle className="relative size-5" />}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-lavender/50 p-4">
          <div className="mx-auto h-[640px] max-w-[360px] overflow-hidden rounded-[32px] border-8 border-ink bg-background shadow-lg">{chat}</div>
          <p className="mt-3 text-center text-xs text-muted-foreground">Preview only — {channel === 'whatsapp' ? 'WhatsApp' : 'Instagram'} is not connected. Replies use the same agent with messaging-style answers.</p>
        </div>
      )}
    </section>
  );
}
