import { useEffect, useMemo, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, validateUIMessages, type UIMessage } from 'ai';
import { useServerFn } from '@tanstack/react-start';
import { loadConversation } from '@/lib/agent.functions';
import { supabase } from '@/integrations/supabase/client';
import { Conversation, ConversationContent, ConversationScrollButton } from '@/components/ai-elements/conversation';
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message';
import { PromptInput, PromptInputTextarea, PromptInputFooter, PromptInputSubmit } from '@/components/ai-elements/prompt-input';
import { Shimmer } from '@/components/ai-elements/shimmer';
import mascot from '@/assets/core-agent.png';

export function AgentChat() {
  const load = useServerFn(loadConversation);
  const [initial,setInitial] = useState<UIMessage[] | null>(null); const [error,setError]=useState('');
  useEffect(()=>{let active=true; load().then(async data=>{const messages=await validateUIMessages({messages:data});if(active)setInitial(messages);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[load]);
  if(error)return <p className="py-8 text-destructive">{error}</p>;
  if(!initial)return <div className="py-10"><Shimmer>Loading conversation…</Shimmer></div>;
  return <ChatWindow initial={initial} />;
}
function ChatWindow({initial}:{initial:UIMessage[]}) {
  const textarea=useRef<HTMLTextAreaElement>(null); const [text,setText]=useState('');
  const transport=useMemo(()=>new DefaultChatTransport({api:'/api/chat',fetch:async (input,init)=>{
    const {data}=await supabase.auth.getSession(); const headers=new Headers(init?.headers);if(data.session)headers.set('Authorization',`Bearer ${data.session.access_token}`);
    const response=await fetch(input,{...init,headers});if(!response.ok){const body=await response.json();throw new Error(body.error ?? 'Chat failed.');}return response;
  }}),[]);
  const {messages,sendMessage,status,error,stop}=useChat({id:'core-conversation',messages:initial,transport});
  useEffect(()=>{if(!document.querySelector('[role="dialog"]'))textarea.current?.focus();},[status]);
  return <div className="flex h-[620px] max-h-[80vh] min-h-[400px] flex-col">
    <Conversation className="min-h-0 flex-1"><ConversationContent className="px-0">{messages.length===0 && <div className="flex flex-col items-center py-12"><img src={mascot} width={816} height={816} className="h-28 w-28" alt="Core assistant" /><h2 className="mt-4 text-lg font-semibold">What’s on your mind?</h2></div>}{messages.map(message=><Message key={message.id} from={message.role}><MessageContent className={message.role==='user'?'bg-ink text-ink-foreground':''}>{message.parts.map((part,i)=>part.type==='text'?<MessageResponse key={i}>{part.text}</MessageResponse>:part.type==='reasoning'?<details key={i} className="mb-2 text-xs text-muted-foreground"><summary>Thinking</summary><MessageResponse>{part.text}</MessageResponse></details>:null)}</MessageContent></Message>)}{status==='submitted' && <Shimmer>Core is thinking…</Shimmer>}</ConversationContent><ConversationScrollButton /></Conversation>
    {error && <p role="alert" className="mb-3 text-sm text-destructive">{error.message}</p>}
    <PromptInput onSubmit={()=>{if(!text.trim() || status==='submitted' || status==='streaming')return;sendMessage({text});setText('');textarea.current?.focus();}}><PromptInputTextarea ref={textarea} autoFocus value={text} onChange={e=>setText(e.target.value)} placeholder="Message Core…" disabled={status==='submitted' || status==='streaming'} /><PromptInputFooter className="justify-end"><PromptInputSubmit status={status} onStop={stop} disabled={!text.trim() && status!=='submitted' && status!=='streaming'} /></PromptInputFooter></PromptInput>
  </div>;
}