import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { conversationMessages, customerDetails } from './messages';

export const listInbox = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ page: z.number().int().min(1).max(10000), channel: z.string().max(30), agent: z.string().uuid().optional(), q: z.string().max(120) }))
  .handler(async ({ context, data }) => {
    // All existing persisted visitor conversations are website chats. Preview channels are never saved.
    if (data.channel !== 'All channels' && data.channel !== 'Website') return { rows: [], hasMore: false };
    let query = context.supabase.from('agent_visitors')
      .select('id,agent_id,messages,lead,created_at,business_agents!inner(name,user_id)')
      .eq('business_agents.user_id', context.userId)
      .order('created_at', { ascending: false }).order('id', { ascending: false });
    if (data.agent) query = query.eq('agent_id', data.agent);
    if (data.q.trim()) query = query.ilike('lead->>name', `%${data.q.trim().replace(/[%_\\]/g, '\\$&')}%`);
    const start = (data.page - 1) * 20;
    const { data: rows, error } = await query.range(start, start + 20);
    if (error) throw Error('Customer conversations could not be loaded. Please try again.');
    return {
      rows: rows.slice(0, 20).map((row) => ({ id: row.id, agentId: row.agent_id, agentName: row.business_agents.name, createdAt: row.created_at, channel: 'Website', customer: customerDetails(row.lead), messages: conversationMessages(row.messages) })),
      hasMore: rows.length > 20,
    };
  });