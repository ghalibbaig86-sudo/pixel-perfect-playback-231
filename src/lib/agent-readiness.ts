import type { AgentConfig } from './agent-config';
import { buildKnowledge } from './agent-prompt';

export type ReadinessItem = { id: string; label: string; ok: boolean; required: boolean; hint: string };

export function readiness(name: string, config: AgentConfig): ReadinessItem[] {
  return [
    { id: 'name', label: 'Agent has a name', ok: name.trim().length > 0, required: true, hint: 'Add a name in the header.' },
    { id: 'business', label: 'Business name is set', ok: config.business.trim().length > 0, required: true, hint: 'Build → Identity' },
    { id: 'welcome', label: 'Welcome message is written', ok: config.welcome.trim().length > 0, required: true, hint: 'Build → Greeting' },
    { id: 'instructions', label: 'Instructions tell the agent how to help', ok: config.instructions.trim().length > 0, required: true, hint: 'Build → Behavior' },
    { id: 'knowledge', label: 'At least one piece of business knowledge', ok: buildKnowledge(config).length > 0, required: true, hint: 'Train → add a source or FAQ' },
    { id: 'sources', label: 'No failed knowledge sources', ok: config.sources.every((s) => s.status === 'ready'), required: false, hint: 'Train → retry or remove failed sources' },
    { id: 'contact', label: 'Team contact for handoff', ok: config.contact.trim().length > 0, required: false, hint: 'Build → Behavior' },
  ];
}

export function canPublish(name: string, config: AgentConfig): boolean {
  return readiness(name, config).every((item) => item.ok || !item.required);
}

export type AgentStatus = 'draft' | 'live' | 'offline';
export function agentStatus(agent: { published_config: unknown; paused: boolean; archived: boolean }): AgentStatus {
  if (agent.published_config === null || agent.published_config === undefined) return 'draft';
  return agent.paused || agent.archived ? 'offline' : 'live';
}

/** Which required lead fields a visitor has not filled in. */
export function missingLeadFields(capture: AgentConfig['leadCapture'], lead: Partial<Record<'name' | 'email' | 'phone' | 'company', string | undefined>> | undefined): string[] {
  if (!capture.enabled) return [];
  return (['name', 'email', 'phone', 'company'] as const).filter((f) => capture[f] === 'required' && !lead?.[f]?.trim());
}
