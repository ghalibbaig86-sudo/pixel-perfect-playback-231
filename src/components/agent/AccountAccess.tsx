import {useState,type ReactNode} from 'react';
import {useAccount} from './AccountProvider';
import {supabase} from '@/integrations/supabase/client';
import {lovable} from '@/integrations/lovable';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {toast} from 'sonner';
import type {User} from '@supabase/supabase-js';
export function AccountAccess({children}:{children:(user:User)=>ReactNode}){
 const {user,ready}=useAccount();
 const [signup,setSignup]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false);
 if(!ready)return <p className="p-8 text-muted-foreground">Loading account…</p>;
 if(user)return <>{children(user)}</>;
 return <div className="mx-auto max-w-sm py-16"><h1 className="mb-2 text-2xl font-semibold">Your agent workspace</h1><p className="mb-6 text-sm text-muted-foreground">Sign in to create and manage your business agents.</p><form className="space-y-3" onSubmit={async e=>{e.preventDefault();setBusy(true);const result=signup?await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+'/agent'}}):await supabase.auth.signInWithPassword({email,password});setBusy(false);if(result.error)toast.error(result.error.message);else if(signup&&!result.data.session)toast.success('Check your email to confirm your account.');}}><Input aria-label="Email" type="email" placeholder="Email" required value={email} onChange={e=>setEmail(e.target.value)}/><Input aria-label="Password" type="password" placeholder="Password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)}/><Button className="w-full" disabled={busy}>{signup?'Create account':'Sign in'}</Button></form><Button variant="link" onClick={()=>setSignup(!signup)}>{signup?'Already have an account?':'Create an account'}</Button><Button variant="link" onClick={async()=>{const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+'/reset-password'});error?toast.error(error.message):toast.success('Password reset email sent.');}}>Forgot password?</Button><div className="mt-4 space-y-2">{(['google','lovable'] as const).map(provider=><Button key={provider} variant="outline" className="w-full" onClick={async()=>{const result=await lovable.auth.signInWithOAuth(provider,{redirect_uri:window.location.origin+'/agent'});if(result.error)toast.error(result.error.message);}}>Continue with {provider==='google'?'Google':'Lovable'}</Button>)}</div></div>;
}