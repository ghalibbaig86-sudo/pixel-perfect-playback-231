import { describe, it, expect } from 'vitest';
import { defaultConfig, readConfig, type AgentConfig } from '@/lib/agent-config';
import { buildInstructions, buildKnowledge } from '@/lib/agent-prompt';
import { agentStatus, canPublish, missingLeadFields } from '@/lib/agent-readiness';

const faq = (enabled: boolean) => ({ id: '1', question: 'Where is the Zorblat office?', answer: 'On Plum Street 99.', category: '', enabled });
const ready: AgentConfig = { ...defaultConfig, business: 'Zorblat', faqs: [faq(true)] };

describe('Agent knowledge', () => {
  it('answers from an enabled FAQ', () => { expect(buildInstructions(ready)).toContain('On Plum Street 99.'); });
  it('leaves a switched-off FAQ out of answers', () => { expect(buildInstructions({ ...ready, faqs: [faq(false)] })).not.toContain('Plum Street'); });
  it('ignores knowledge sources that failed to import', () => {
    const sources = [{ id: 'a', type: 'url' as const, title: 'x', content: 'secret page text', status: 'failed' as const, error: 'nope' }];
    expect(buildKnowledge({ ...defaultConfig, sources })).toBe('');
  });
  it('adapts replies to the channel', () => { expect(buildInstructions(ready, 'whatsapp')).toContain('WhatsApp'); });
  it('reads agents saved before the new settings existed', () => { expect(readConfig({ business: 'Old' }).leadCapture.enabled).toBe(false); });
});

describe('Publishing', () => {
  it('blocks publishing without business knowledge', () => { expect(canPublish('Helper', { ...defaultConfig, business: 'Zorblat' })).toBe(false); });
  it('allows publishing once the required items are done', () => { expect(canPublish('Helper', ready)).toBe(true); });
  it('shows draft, live and offline states', () => {
    expect(agentStatus({ published_config: null, paused: false, archived: false })).toBe('draft');
    expect(agentStatus({ published_config: {}, paused: false, archived: false })).toBe('live');
    expect(agentStatus({ published_config: {}, paused: true, archived: false })).toBe('offline');
  });
});

describe('Lead capture', () => {
  const capture = { ...defaultConfig.leadCapture, enabled: true };
  it('requires the fields marked required', () => { expect(missingLeadFields(capture, { name: 'Ana' })).toEqual(['email']); });
  it('asks for nothing when lead capture is off', () => { expect(missingLeadFields(defaultConfig.leadCapture, undefined)).toEqual([]); });
});
