import {useMemo,useState} from 'react';
import {useChat} from '@ai-sdk/react';
import {DefaultChatTransport} from 'ai';
import {supabase} from '@/integrations/supabase/client';
import {Conversation,ConversationContent} from '@/components/ai-elements/conversation';
import {Message,MessageContent,MessageResponse} from '@/components/ai-elements/message';
import {PromptInput,PromptInputTextarea,PromptInputFooter,PromptInputSubmit} from '@/components/ai-elements/prompt-input';
import {Shimmer} from '@/components/ai-elements/shimmer';
import type {AgentConfig} from '@/lib/agent-config';
export function BusinessChat({id,config,test=false}:{id:string;config:AgentConfig;test?:boolean}){
 const [text,setText]=useState('');
 const transport=useMemo(()=>new DefaultChatTransport({api:'/api/public/agent-chat',body:{agentId:id,test,config:test?config:undefined},fetch:async(input,init)=>{const headers=new Headers(init?.headers);if(test){const {data}=await supabase.auth.getSession();if(data.session)headers.set('authorization',`Bearer ${data.session.access_token}`);}const response=await fetch(input,{...init,headers});if(!response.ok){const body=await response.json();throw Error(body.error??'Chat failed');}return response;}}),[id,test,config]);
 const {messages,sendMessage,status,error,stop}=useChat({transport});
 return <div className="flex h-full flex-col"><header className="flex items-center gap-3 p-4" style={{backgroundColor:config.color,color:config.background}}>{config.avatar?<img src={config.avatar} alt="Agent" className="size-8 rounded-full object-cover"/>:<span className="text-lg font-bold">C</span>}<div><p className="text-sm font-semibold">{config.business||'Customer support'}</p><p className="text-xs opacity-80">Online</p></div></header><Conversation className="min-h-0 flex-1"><ConversationContent className="gap-4 p-4"><Message from="assistant"><MessageContent><MessageResponse>{config.welcome}</MessageResponse></MessageContent></Message>{messages.map(m=><Message key={m.id} from={m.role}><MessageContent>{m.parts.map((p,i)=>p.type==='text'?<MessageResponse key={i}>{p.text}</MessageResponse>:null)}</MessageContent></Message>)}{status==='submitted'&&<Shimmer>Thinking…</Shimmer>}</ConversationContent></Conversation>{error&&<p role="alert" className="px-4 text-xs text-destructive">{error.message}</p>}<div className="p-3"><PromptInput onSubmit={()=>{if(text.trim()){sendMessage({text});setText('');}}}><PromptInputTextarea autoFocus value={text} onChange={e=>setText(e.target.value)} placeholder="Type your message…"/><PromptInputFooter className="justify-end"><PromptInputSubmit status={status} onStop={stop} disabled={!text.trim()&&status==='ready'}/></PromptInputFooter></PromptInput></div></div>;
}