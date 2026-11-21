import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {useRouter} from '@tanstack/react-router';
import {useQueryClient} from '@tanstack/react-query';
import type {User} from '@supabase/supabase-js';
import {supabase} from '@/integrations/supabase/client';

const AccountContext=createContext<{user:User|null;ready:boolean}>({user:null,ready:false});
export function AccountProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(null),[ready,setReady]=useState(false);
 const router=useRouter(),query=useQueryClient();
 useEffect(()=>{
  let active=true;
  supabase.auth.getUser().then(({data})=>{if(active){setUser(data.user);setReady(true);}}).catch(()=>{if(active)setReady(true);});
  const {data}=supabase.auth.onAuthStateChange((event,session)=>{
   if(event!=='SIGNED_IN'&&event!=='SIGNED_OUT'&&event!=='USER_UPDATED')return;
   setUser(session?.user??null);setReady(true);
   void router.invalidate();if(event!=='SIGNED_OUT')void query.invalidateQueries();
  });
  return()=>{active=false;data.subscription.unsubscribe();};
 },[router,query]);
 return <AccountContext.Provider value={{user,ready}}>{children}</AccountContext.Provider>;
}
export const useAccount=()=>useContext(AccountContext);