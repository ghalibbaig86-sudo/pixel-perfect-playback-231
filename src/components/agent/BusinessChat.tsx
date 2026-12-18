import { useMemo, useRef, useState, type FormEvent } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { supabase } from '@/integrations/supabase/client';
import { Conversation, ConversationContent } from '@/components/ai-elements/conversation';
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message';
import { PromptInput, PromptInputTextarea, PromptInputFooter, PromptInputSubmit } from '@/components/ai-elements/prompt-input';
import { Shimmer } from '@/components/ai-elements/shimmer';
import { leadFields, readableOn, type AgentConfig, type LeadField } from '@/lib/agent-config';
import type { Channel } from '@/lib/agent-prompt';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Lead = Partial<Record<LeadField, string>>;
type Appearance = Pick<AgentConfig, 'business' | 'welcome' | 'questions' | 'color' | 'background' | 'textColor' | 'avatar' | 'bubbleColor' | 'leadCapture'>;
const leadLabels: Record<LeadField, string> = { name: 'Name', email: 'Email', phone: 'Phone', company: 'Company' };

export function BusinessChat({ id, config, draft, test = false, channel = 'website', onTrain }: {
  id: string;
  /** What the chat looks like. */
  config: Appearance;
  /** Owner tests only: the full draft the reply should be generated from. */
  draft?: AgentConfig;
  test?: boolean;
  channel?: Channel;
  /** Owner training: called with a visitor question and the agent's answer. */
  onTrain?: (question: string, answer: string, correct: boolean) => void;
}) {
  const [text, setText] = useState('');
  const [lead, setLead] = useState<Lead | null>(null);
  const [form, setForm] = useState<Lead>({});
  const session = useRef<string | undefined>(undefined);
  const live = useRef({ draft, channel, lead });
  live.current = { draft, channel, lead };
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/public/agent-chat',
        body: () => {
          session.current ??= crypto.randomUUID();
          const now = live.current;
          return {
            agentId: id,
            test,
            channel: now.channel,
            ...(test && now.draft ? { config: now.draft } : {}),
            ...(now.lead ? { lead: now.lead } : {}),
            sessionId: session.current,
            websiteOrigin: new URLSearchParams(window.location.search).get('origin') ?? window.location.origin,
          };
        },
        fetch: async (input, init) => {
          const headers = new Headers(init?.headers);
          if (test) {
            const { data } = await supabase.auth.getSession();
            if (data.session) headers.set('authorization', `Bearer ${data.session.access_token}`);
          }
          const response = await fetch(input, { ...init, headers });
          if (!response.ok) {
            const body = await response.json().catch(() => ({}));
            throw Error(body.error ?? 'Chat failed');
          }
          return response;
        },
      }),
    [id, test],
  );
  const { messages, sendMessage, status, error, stop } = useChat({ transport });
  const capture = config.leadCapture;
  const fields = leadFields.filter((f) => capture[f] !== 'off');
  const needsLead = capture.enabled && fields.length > 0 && !lead;
  const textOf = (index: number) => messages[index]?.parts.map((p) => (p.type === 'text' ? p.text : '')).join('') ?? '';
  const submitLead = (e: FormEvent) => {
    e.preventDefault();
    setLead(form);
  };

  return (
    <div className="flex h-full flex-col" style={{ backgroundColor: config.background, color: config.textColor }}>
      <header className="flex shrink-0 items-center gap-3 p-4" style={{ backgroundColor: config.color, color: readableOn(config.color) }}>
        {config.avatar ? <img src={config.avatar} alt="" className="size-8 rounded-full object-cover" /> : <span className="grid size-8 place-items-center rounded-full bg-white/20 text-sm font-bold">{(config.business || 'C').slice(0, 1).toUpperCase()}</span>}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{config.business || 'Customer support'}</p>
          <p className="text-xs opacity-80">Online</p>
        </div>
      </header>
      {needsLead ? (
        <form onSubmit={submitLead} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
          <p className="text-sm">{config.welcome}</p>
          <p className="text-xs opacity-70">Before we start, how can we reach you?</p>
          {fields.map((f) => (
            <label key={f} className="block text-xs font-medium">
              {leadLabels[f]}{capture[f] === 'optional' ? ' (optional)' : ''}
              <Input className="mt-1 bg-white text-black" type={f === 'email' ? 'email' : f === 'phone' ? 'tel' : 'text'} required={capture[f] === 'required'} maxLength={200} value={form[f] ?? ''} onChange={(e) => setForm((v) => ({ ...v, [f]: e.target.value }))} />
            </label>
          ))}
          {capture.privacy && <p className="text-[11px] opacity-70">{capture.privacy}</p>}
          {test && <p className="text-[11px] opacity-70">Test mode — these details are not saved.</p>}
          <Button type="submit" style={{ backgroundColor: config.color, color: readableOn(config.color) }}>Start chat</Button>
        </form>
      ) : (
        <>
          <Conversation className="min-h-0 flex-1">
            <ConversationContent className="gap-4 p-4">
              <Message from="assistant"><MessageContent style={{ color: config.textColor }}><MessageResponse>{config.welcome}</MessageResponse></MessageContent></Message>
              {messages.length === 0 && config.questions.split('\n').filter(Boolean).slice(0, 4).map((q) => (
                <Button key={q} variant="outline" size="sm" className="h-auto whitespace-normal bg-transparent text-left" style={{ color: config.textColor, borderColor: config.color }} onClick={() => sendMessage({ text: q })}>{q}</Button>
              ))}
              {messages.map((m, index) => (
                <Message key={m.id} from={m.role}>
                  <MessageContent style={m.role === 'user' ? { backgroundColor: config.bubbleColor, color: readableOn(config.bubbleColor) } : { color: config.textColor }}>
                    {m.parts.map((p, i) => (p.type === 'text' ? <MessageResponse key={i}>{p.text}</MessageResponse> : null))}
                  </MessageContent>
                  {onTrain && m.role === 'assistant' && status === 'ready' && (
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => onTrain(textOf(index - 1), textOf(index), true)}>Save as FAQ</Button>
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => onTrain(textOf(index - 1), textOf(index), false)}>Correct this</Button>
                    </div>
                  )}
                </Message>
              ))}
              {status === 'submitted' && <Shimmer>Thinking…</Shimmer>}
            </ConversationContent>
          </Conversation>
          {error && <p role="alert" className="px-4 text-xs text-destructive">{error.message}</p>}
          <div className="shrink-0 p-3 text-foreground">
            <PromptInput onSubmit={() => { if (text.trim()) { sendMessage({ text }); setText(''); } }}>
              <PromptInputTextarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your message…" />
              <PromptInputFooter className="justify-end"><PromptInputSubmit status={status} onStop={stop} disabled={!text.trim() && status === 'ready'} /></PromptInputFooter>
            </PromptInput>
          </div>
        </>
      )}
    </div>
  );
}
