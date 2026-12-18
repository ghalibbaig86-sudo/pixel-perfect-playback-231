import { describe, expect, it } from 'vitest';
import { conversationMessages, customerDetails } from '@/lib/messages';

describe('Saved customer conversations', () => {
  it('keeps customer and agent text in its saved order', () => {
    expect(conversationMessages([{ role: 'user', parts: [{ type: 'text', text: 'Hello' }] }, { role: 'assistant', parts: [{ type: 'text', text: 'How can ' }, { type: 'text', text: 'I help?' }] }])).toEqual([{ role: 'customer', text: 'Hello' }, { role: 'agent', text: 'How can I help?' }]);
  });
  it('does not display system instructions or non-text parts as customer messages', () => {
    expect(conversationMessages([{ role: 'system', parts: [{ type: 'text', text: 'Private instructions' }] }, { role: 'user', parts: [{ type: 'tool', text: 'Hidden' }] }])).toEqual([]);
  });
  it('handles older chats without captured contact details', () => {
    expect(customerDetails(null)).toEqual({ name: '', email: '', phone: '', company: '' });
    expect(customerDetails({ name: 'Ana', email: 'ana@example.com', phone: 123 })).toEqual({ name: 'Ana', email: 'ana@example.com', phone: '', company: '' });
  });
});