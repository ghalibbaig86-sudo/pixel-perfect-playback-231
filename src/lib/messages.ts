import type { Json } from '@/integrations/supabase/types';

export const inboxChannels = ['All channels', 'Website', 'WhatsApp', 'Instagram', 'Messenger', 'Telegram'] as const;

export function conversationMessages(value: Json): { role: 'customer' | 'agent'; text: string }[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((message) => {
    if (!message || typeof message !== 'object' || Array.isArray(message)) return [];
    if (message['role'] !== 'user' && message['role'] !== 'assistant') return [];
    const parts = message['parts'];
    const text = Array.isArray(parts) ? parts.flatMap((part) => part && typeof part === 'object' && !Array.isArray(part) && part['type'] === 'text' && typeof part['text'] === 'string' ? [part['text']] : []).join('') : '';
    return text ? [{ role: message['role'] === 'user' ? 'customer' as const : 'agent' as const, text }] : [];
  });
}

export function customerDetails(value: Json) {
  const lead = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  return Object.fromEntries(['name', 'email', 'phone', 'company'].map((key) => [key, typeof lead[key] === 'string' ? lead[key] : ''])) as Record<'name' | 'email' | 'phone' | 'company', string>;
}