import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { agentConfigSchema } from './agent-config';
import { canPublish } from './agent-readiness';

const id = z.string().uuid();

export const listAgents = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from('business_agents').select('*').eq('user_id', context.userId).order('created_at', { ascending: false });
  if (error) throw Error(error.message);
  return data;
});

export const getAgent = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(id).handler(async ({ data, context }) => {
  const result = await context.supabase.from('business_agents').select('*').eq('id', data).eq('user_id', context.userId).maybeSingle();
  if (result.error) throw Error(result.error.message);
  return result.data;
});

/** Saves the draft only; the live agent changes through publishAgent. */
export const saveAgent = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: id.optional(), name: z.string().trim().min(1).max(120), config: agentConfigSchema }))
  .handler(async ({ data, context }) => {
    const row = { name: data.name, config: data.config };
    const result = data.id
      ? await context.supabase.from('business_agents').update(row).eq('id', data.id).eq('user_id', context.userId).select().single()
      : await context.supabase.from('business_agents').insert({ ...row, user_id: context.userId }).select().single();
    if (result.error) throw Error(result.error.message);
    return result.data;
  });

export const publishAgent = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id, name: z.string().trim().min(1).max(120), config: agentConfigSchema }))
  .handler(async ({ data, context }) => {
    if (!canPublish(data.name, data.config)) throw Error('Finish the required checklist items before publishing.');
    const db = context.supabase;
    const owned = await db.from('business_agents').select('id').eq('id', data.id).eq('user_id', context.userId).maybeSingle();
    if (owned.error || !owned.data) throw Error('Agent not found.');
    const last = await db.from('agent_versions').select('version').eq('agent_id', data.id).order('version', { ascending: false }).limit(1).maybeSingle();
    if (last.error) throw Error(last.error.message);
    // The snapshot is written first: if it fails, the live agent is left untouched.
    const version = await db.from('agent_versions').insert({ agent_id: data.id, user_id: context.userId, version: (last.data?.version ?? 0) + 1, config: data.config }).select('id,version,created_at').single();
    if (version.error) throw Error(version.error.message);
    const agent = await db.from('business_agents').update({ name: data.name, config: data.config, published_config: data.config, paused: false }).eq('id', data.id).eq('user_id', context.userId).select().single();
    if (agent.error) throw Error(agent.error.message);
    return { agent: agent.data, version: version.data };
  });

export const setAgentOffline = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id, offline: z.boolean() }))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.from('business_agents').update({ paused: data.offline }).eq('id', data.id).eq('user_id', context.userId).select().single();
    if (result.error) throw Error(result.error.message);
    return result.data;
  });

export const listVersions = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(id).handler(async ({ data, context }) => {
  const result = await context.supabase.from('agent_versions').select('id,version,created_at').eq('agent_id', data).eq('user_id', context.userId).order('version', { ascending: false }).limit(50);
  if (result.error) throw Error(result.error.message);
  return result.data;
});

/** Copies an old version into the draft; the live agent is not changed. */
export const restoreVersion = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ agentId: id, versionId: id }))
  .handler(async ({ data, context }) => {
    const version = await context.supabase.from('agent_versions').select('config').eq('id', data.versionId).eq('agent_id', data.agentId).eq('user_id', context.userId).single();
    if (version.error) throw Error(version.error.message);
    const result = await context.supabase.from('business_agents').update({ config: version.data.config }).eq('id', data.agentId).eq('user_id', context.userId).select().single();
    if (result.error) throw Error(result.error.message);
    return result.data;
  });

export const deleteAgent = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(id).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from('business_agents').delete().eq('id', data).eq('user_id', context.userId);
  if (error) throw Error(error.message);
});

export const agentActivity = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(id).handler(async ({ data, context }) => {
  const result = await context.supabase.from('agent_visitors').select('id,messages,lead,created_at').eq('agent_id', data).order('created_at', { ascending: false }).limit(200);
  if (result.error) throw Error(result.error.message);
  return result.data;
});

export const importWebsite = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ url: z.string().trim().min(1).max(2000) }))
  .handler(async ({ data }) => {
    const { importPage } = await import('./knowledge-import.server');
    try {
      return { ok: true as const, ...(await importPage(data.url)) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : 'The page could not be imported.' };
    }
  });
