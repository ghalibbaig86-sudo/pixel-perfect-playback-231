import { streamResponse, GatewayError } from '@lovable.dev/ai-gateway';
import { validateUIMessages, createUIMessageStream, createUIMessageStreamResponse } from 'ai';
import { z } from 'zod';
import { agentConfigSchema, readConfig } from './agent-config';
import { buildInstructions } from './agent-prompt';
import { missingLeadFields } from './agent-readiness';
import { isAgentLive, allowedWebsite } from './agent-visibility';
import type { Json } from '@/integrations/supabase/types';

const short = z.string().trim().max(200);
const bodySchema = z.object({
  agentId: z.string().uuid(),
  test: z.boolean().default(false),
  config: agentConfigSchema.optional(),
  channel: z.enum(['website', 'whatsapp', 'instagram']).default('website'),
  messages: z.array(z.unknown()),
  sessionId: z.string().uuid().optional(),
  websiteOrigin: z.string().optional(),
  lead: z.object({ name: short, email: short, phone: short, company: short }).partial().optional(),
});

export async function visitorChat(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    const { supabaseAdmin: db } = await import('@/integrations/supabase/client.server');
    const { data: agent, error } = await db.from('business_agents').select('*').eq('id', body.agentId).single();
    if (error || !agent) return Response.json({ error: 'Agent not found' }, { status: 404 });
    if (body.test) {
      const token = request.headers.get('authorization')?.replace('Bearer ', '');
      if (!token) return Response.json({ error: 'Sign in required' }, { status: 401 });
      const { data } = await db.auth.getUser(token);
      if (data.user?.id !== agent.user_id) return Response.json({ error: 'Access denied' }, { status: 403 });
    } else if (!isAgentLive(agent)) return Response.json({ error: 'This agent is offline.' }, { status: 403 });
    // Owner tests run on the draft they are editing; visitors only ever get the published snapshot.
    const config = body.test ? readConfig(body.config ?? agent.config) : readConfig(agent.published_config);
    const channel = body.test ? body.channel : 'website';
    if (!body.test && config.domains.trim() && !allowedWebsite(config, body.websiteOrigin ?? '')) return Response.json({ error: 'This website is not enabled for this agent.' }, { status: 403 });
    if (!body.test && missingLeadFields(config.leadCapture, body.lead).length) return Response.json({ error: 'Please share your contact details to start the chat.' }, { status: 400 });
    const messages = await validateUIMessages({ messages: body.messages });
    if (messages.length > 100) return Response.json({ error: 'Please start a new conversation.' }, { status: 400 });
    if (messages.some((m) => m.role !== 'user' && m.role !== 'assistant')) return Response.json({ error: 'Invalid message role.' }, { status: 400 });
    const upstream = await streamResponse(
      {
        model: 'openai/gpt-6-astra',
        instructions: buildInstructions(config, channel),
        input: messages.map((m) => ({ role: m.role, content: m.parts.filter((p) => p.type === 'text').map((p) => p.text).join('\n') })),
        reasoning: { effort: 'low' },
      },
      { signal: request.signal },
    );
    const session = body.sessionId ?? crypto.randomUUID();
    const lead = config.leadCapture.enabled && body.lead && Object.values(body.lead).some(Boolean) ? (body.lead as Exclude<Json, null>) : null;
    const stream = createUIMessageStream({
      originalMessages: messages,
      onError: (e) => (e instanceof Error ? e.message : 'Chat failed'),
      onFinish: async ({ messages: completed }) => {
        if (body.test) return; // Builder tests never create conversations or leads.
        const transcript = JSON.parse(JSON.stringify(completed)) as Exclude<Json, null>;
        const existing = await db.from('agent_visitors').select('id').eq('agent_id', agent.id).eq('session_hash', session).limit(1).maybeSingle();
        const saved = existing.data
          ? await db.from('agent_visitors').update({ messages: transcript, ...(lead ? { lead } : {}) }).eq('id', existing.data.id)
          : await db.from('agent_visitors').insert({ agent_id: agent.id, session_hash: session, messages: transcript, ...(lead ? { lead } : {}) });
        if (saved.error) throw Error('Conversation could not be saved.');
      },
      execute: async ({ writer }) => {
        writer.write({ type: 'start', messageId: crypto.randomUUID() });
        writer.write({ type: 'text-start', id: 'reply' });
        for await (const event of upstream) {
          if (event.type === 'response.output_text.delta' || event.type === 'response.refusal.delta') writer.write({ type: 'text-delta', id: 'reply', delta: event.delta });
        }
        writer.write({ type: 'text-end', id: 'reply' });
        writer.write({ type: 'finish' });
      },
    });
    return createUIMessageStreamResponse({ stream });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : 'Chat failed' }, { status: e instanceof GatewayError ? (e.httpStatus ?? 500) : 400 });
  }
}
