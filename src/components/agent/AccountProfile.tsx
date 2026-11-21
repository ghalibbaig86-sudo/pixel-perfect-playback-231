import {useEffect,useState} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import {useNavigate} from '@tanstack/react-router';
import type {User} from '@supabase/supabase-js';
import {supabase} from '@/integrations/supabase/client';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {toast} from 'sonner';

export function AccountProfile({user}:{user:User}){
 const [name,setName]=useState(''),[photo,setPhoto]=useState(''),[avatarPath,setAvatarPath]=useState<string|null>(null),[busy,setBusy]=useState(false);
 const query=useQueryClient(),navigate=useNavigate();
 useEffect(()=>{let active=true;supabase.from('profiles').select('display_name,avatar_url').eq('id',user.id).maybeSingle().then(async({data,error})=>{
  if(error){toast.error(error.message);return;}if(!active)return;setName(data?.display_name??'');setAvatarPath(data?.avatar_url??null);
  if(data?.avatar_url){if(data.avatar_url.startsWith('https://'))setPhoto(data.avatar_url);else{const {data:url}=await supabase.storage.from('profile-photos').createSignedUrl(data.avatar_url,3600);if(active&&url)setPhoto(url.signedUrl);}}
 });return()=>{active=false;};},[user.id]);
 return <div className="max-w-lg space-y-6 py-8"><h1 className="text-2xl font-semibold">Your profile</h1>{photo&&<img src={photo} alt="Your profile" className="size-24 rounded-full object-cover"/>}<label className="block space-y-2 text-sm">Profile photo<input type="file" accept="image/jpeg,image/png,image/webp" className="block text-xs" disabled={busy} onChange={async e=>{
  const file=e.target.files?.[0];if(!file)return;if(file.size>5*1024*1024){toast.error('Choose a photo smaller than 5 MB.');return;}
  setBusy(true);try{const path=user.id+'/'+crypto.randomUUID();const {error}=await supabase.storage.from('profile-photos').upload(path,file,{contentType:file.type});if(error)throw error;const {data,error:signError}=await supabase.storage.from('profile-photos').createSignedUrl(path,3600);if(signError)throw signError;setAvatarPath(path);setPhoto(data.signedUrl);}catch(e){toast.error(e instanceof Error?e.message:'Photo upload failed.');}finally{setBusy(false);}
 }}/></label><form className="space-y-4" onSubmit={async e=>{e.preventDefault();setBusy(true);const {error}=await supabase.from('profiles').upsert({id:user.id,display_name:name,avatar_url:avatarPath});setBusy(false);error?toast.error(error.message):toast.success('Profile saved.');}}><label className="block space-y-2 text-sm">Display name<Input value={name} onChange={e=>setName(e.target.value)}/></label><Button disabled={busy}>Save profile</Button></form><Button variant="outline" onClick={async()=>{await query.cancelQueries();query.clear();const {error}=await supabase.auth.signOut();if(error){toast.error(error.message);return;}await navigate({to:'/agent',replace:true});}}>Sign out</Button></div>;
}