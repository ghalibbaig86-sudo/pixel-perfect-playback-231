import { streamResponse, GatewayError, type ResponsesInputItem } from '@lovable.dev/ai-gateway';
import { createUIMessageStream, createUIMessageStreamResponse, validateUIMessages, type UIMessage } from 'ai';
import { createClient } from '@supabase/supabase-js';
import type { Database, Json } from '@/integrations/supabase/types';

export async function handleChat(request: Request) {
  const url = process.env['SUPABASE_URL']; const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if(!url || !key) return Response.json({error:'Account service is unavailable.'},{status:503});
  const authorization = request.headers.get('authorization');
  if(!authorization?.startsWith('Bearer ')) return Response.json({error:'Please sign in to chat.'},{status:401});
  const db = createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:authorization}}});
  const { data: auth, error: authError } = await db.auth.getUser(authorization.slice(7));
  if(authError || !auth.user) return Response.json({error:'Please sign in again.'},{status:401});
  let messages: UIMessage[];
  try { const body = await request.json(); messages = await validateUIMessages({messages:body.messages}); if(messages.at(-1)?.role !== 'user') throw new Error('Missing message'); }
  catch { return Response.json({error:'Please send a valid message.'},{status:400}); }
  const userId = auth.user.id;
  const save = async (items: UIMessage[]) => {
    const {error} = await db.from('agent_conversations').upsert({user_id:userId,messages:JSON.parse(JSON.stringify(items)) as Exclude<Json, null>,updated_at:new Date().toISOString()});
    if(error) throw new Error(`Chat could not be saved: ${error.message}`);
  };
  try {
    await save(messages);
    const input: ResponsesInputItem[] = messages.map(message => ({role:message.role,content:message.parts.filter(part=>part.type==='text').map(part=>part.text).join('\n')}));
    const upstream = await streamResponse({model:'openai/gpt-6-astra',input,instructions:'You are Core, the Coreply workspace assistant. Help with planning, writing, and brainstorming. Be concise and useful. You cannot access calendar events or workspace records or take actions. Never claim you performed an action.',reasoning:{effort:'low',summary:'auto'},include:['reasoning.encrypted_content']},{signal:request.signal});
    const stream = createUIMessageStream({originalMessages:messages,onError:error=>error instanceof Error ? error.message : 'Chat failed.',onFinish:async ({messages:completed})=>{await save(completed);},execute:async ({writer})=>{
      writer.write({type:'start',messageId:crypto.randomUUID()});
      writer.write({type:'text-start',id:'answer'});
      let reasoningStarted=false;
      for await (const event of upstream) {
        if(event.type==='response.output_text.delta' || event.type==='response.refusal.delta') writer.write({type:'text-delta',id:'answer',delta:event.delta});
        if(event.type==='response.reasoning_summary_text.delta') { if(!reasoningStarted){writer.write({type:'reasoning-start',id:'thinking'});reasoningStarted=true;} writer.write({type:'reasoning-delta',id:'thinking',delta:event.delta}); }
      }
      if(reasoningStarted) writer.write({type:'reasoning-end',id:'thinking'});
      writer.write({type:'text-end',id:'answer'}); writer.write({type:'finish'});
    }});
    return createUIMessageStreamResponse({stream,...(upstream.runId ? {headers:{'X-Lovable-AIG-Run-ID':upstream.runId}}:{})});
  } catch(error) {
    console.error('Agent request failed',error instanceof GatewayError ? error.toJSON() : error);
    return Response.json({error:error instanceof Error ? error.message : 'Chat failed.'},{status:error instanceof GatewayError ? error.httpStatus ?? 500 : 500});
  }
}