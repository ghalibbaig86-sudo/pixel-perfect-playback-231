import {createFileRoute} from '@tanstack/react-router';
import {useEffect,useState} from 'react';
import {useServerFn} from '@tanstack/react-start';
import {AppShell} from '@/components/layout/AppShell';
import {AccountAccess} from '@/components/agent/AccountAccess';
import {AgentBuilder} from '@/components/agent/AgentBuilder';
import {listAgents} from '@/lib/business-agents.functions';
import type {Tables} from '@/integrations/supabase/types';
export const Route=createFileRoute('/agent_/$agentId')({head:()=>({meta:[{title:'Agent builder — Coreply'},{name:'description',content:'Customize and test your business chatbot.'},{property:'og:title',content:'Agent builder — Coreply'},{property:'og:description',content:'Customize your business agent.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),component:()=> <AppShell><AccountAccess>{()=> <Builder/>}</AccountAccess></AppShell>});
function Builder(){const {agentId}=Route.useParams();const load=useServerFn(listAgents);const [agent,setAgent]=useState<Tables<'business_agents'>|null>(null),[error,setError]=useState('');useEffect(()=>{load().then(rows=>{const found=rows.find(a=>a.id===agentId);if(found)setAgent(found);else setError('Agent not found.');}).catch(e=>setError(e.message));},[load,agentId]);return agent?<AgentBuilder agent={agent}/>:<p className="p-10">{error||'Loading agent…'}</p>;}