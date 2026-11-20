import {createFileRoute} from '@tanstack/react-router';
import {useState} from 'react';
import {supabase} from '@/integrations/supabase/client';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {toast} from 'sonner';
export const Route=createFileRoute('/reset-password')({head:()=>({meta:[{title:'Reset password — Coreply'},{name:'description',content:'Reset your Coreply account password.'},{property:'og:title',content:'Reset password — Coreply'},{property:'og:description',content:'Recover your Coreply account.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),component:Reset});
function Reset(){const [password,setPassword]=useState('');return <form className="mx-auto max-w-sm space-y-4 py-20" onSubmit={async e=>{e.preventDefault();const {error}=await supabase.auth.updateUser({password});error?toast.error(error.message):toast.success('Password updated.');}}><h1 className="text-xl font-semibold">Set a new password</h1><Input aria-label="New password" type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/><Button>Save password</Button></form>;}