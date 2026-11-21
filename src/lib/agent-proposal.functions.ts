import {createServerFn} from '@tanstack/react-start';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import {z} from 'zod';
import {defaultConfig,agentConfigSchema} from './agent-config';
export const proposeAgent=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({name:z.string().min(1),brief:z.string().min(1)})).handler(async({data})=>{
 const {streamResponse}=await import('@lovable.dev/ai-gateway');
 const result=await streamResponse({model:'openai/gpt-6-astra',input:`Business name: ${data.name}\nBusiness brief: ${data.brief}`,instructions:'Create a customer support agent configuration proposal. Return JSON with welcome, instructions, questions (newline separated), tone, language, contact, website and knowledge, all strings. Do not invent business facts, contacts, hours or prices. Copy knowledge from the brief. Ask for missing facts in questions.',reasoning:{effort:'low'},text:{format:{type:'json_schema',name:'agent_proposal',strict:true,schema:{type:'object',properties:Object.fromEntries(['welcome','instructions','questions','tone','language','contact','website','knowledge'].map(k=>[k,{type:'string'}])),required:['welcome','instructions','questions','tone','language','contact','website','knowledge'],additionalProperties:false}}}});
 let output='';for await(const event of result){if(event.type==='response.output_text.delta')output+=event.delta;}
 return agentConfigSchema.parse({...defaultConfig,...JSON.parse(output),business:data.name});
});