import {createFileRoute} from '@tanstack/react-router';
import {AppShell} from '@/components/layout/AppShell';
import {AccountAccess} from '@/components/agent/AccountAccess';
import {AccountProfile} from '@/components/agent/AccountProfile';
export const Route=createFileRoute('/account')({head:()=>({meta:[{title:'Your account — Coreply'},{name:'description',content:'Manage your Coreply profile name and photo.'},{property:'og:title',content:'Your account — Coreply'},{property:'og:description',content:'Manage your workspace profile.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),component:()=> <AppShell><AccountAccess>{user=><AccountProfile user={user}/>}</AccountAccess></AppShell>});