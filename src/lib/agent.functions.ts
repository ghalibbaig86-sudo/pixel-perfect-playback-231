import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
export const loadConversation = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const {data,error} = await context.supabase.from('agent_conversations').select('messages').eq('user_id', context.userId).maybeSingle();
  if(error) throw new Error(error.message);
  return data?.messages ?? [];
});