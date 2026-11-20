import {createFileRoute} from '@tanstack/react-router';
import {getWidget} from '@/lib/widget.functions';
import {BusinessChat} from '@/components/agent/BusinessChat';
import {defaultConfig} from '@/lib/agent-config';
export const Route=createFileRoute('/widget/$agentId')({loader:({params})=>getWidget({data:params.agentId}),head:()=>({meta:[{title:'Customer support — Coreply'},{name:'description',content:'Chat with a business support assistant.'},{property:'og:title',content:'Customer support — Coreply'},{property:'og:description',content:'Business customer support chat.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),component:Widget});
function Widget(){const {config}=Route.useLoaderData();const {agentId}=Route.useParams();return <div className="h-dvh bg-card"><BusinessChat id={agentId} config={{...defaultConfig,...config}}/></div>;}