import { z } from 'zod';

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const fieldMode = z.enum(['off', 'optional', 'required']);

export const faqSchema = z.object({
  id: z.string().min(1).max(64),
  question: z.string().max(500),
  answer: z.string().max(4000),
  category: z.string().max(80).default(''),
  enabled: z.boolean().default(true),
});
export type Faq = z.infer<typeof faqSchema>;

export const sourceSchema = z.object({
  id: z.string().min(1).max(64),
  type: z.enum(['url', 'text', 'file']),
  title: z.string().max(300),
  content: z.string().max(20000).default(''),
  status: z.enum(['ready', 'failed']),
  error: z.string().max(300).default(''),
});
export type KnowledgeSource = z.infer<typeof sourceSchema>;

export const leadCaptureSchema = z.object({
  enabled: z.boolean().default(false),
  name: fieldMode.default('required'),
  email: fieldMode.default('required'),
  phone: fieldMode.default('off'),
  company: fieldMode.default('off'),
  privacy: z.string().max(500).default('We only use your details to follow up on this conversation.'),
});
export type LeadCapture = z.infer<typeof leadCaptureSchema>;
export const leadFields = ['name', 'email', 'phone', 'company'] as const;
export type LeadField = (typeof leadFields)[number];

export const agentConfigSchema = z.object({
  business: z.string(),
  website: z.string(),
  welcome: z.string(),
  instructions: z.string(),
  knowledge: z.string().max(40000),
  questions: z.string(),
  contact: z.string(),
  color: hex,
  background: hex,
  textColor: hex,
  avatar: z.string().max(400000),
  width: z.number().min(280).max(520),
  height: z.number().min(360).max(760),
  launcher: z.number().min(36).max(88),
  position: z.enum(['left', 'right']),
  radius: z.number().min(0).max(24),
  language: z.string(),
  tone: z.string(),
  domains: z.string(),
  role: z.enum(['support', 'sales', 'leads', 'booking']).default('support'),
  responseLength: z.enum(['short', 'medium', 'detailed']).default('medium'),
  guardrails: z.string().max(4000).default(''),
  fallback: z.string().max(1000).default("I'm not sure about that. Let me connect you with our team."),
  bubbleColor: hex.default('#8065AE'),
  pulse: z.boolean().default(false),
  primaryChannel: z.enum(['website', 'whatsapp', 'instagram']).default('website'),
  leadCapture: leadCaptureSchema.default({}),
  faqs: z.array(faqSchema).max(100).default([]),
  sources: z.array(sourceSchema).max(15).default([]),
});
export type AgentConfig = z.infer<typeof agentConfigSchema>;

export const defaultConfig: AgentConfig = agentConfigSchema.parse({
  business: '',
  website: '',
  welcome: 'Hi! How can we help you today?',
  instructions: 'Answer customer questions using the business knowledge. If unsure, offer to contact the team. Never invent prices or policies.',
  knowledge: '',
  questions: 'What services do you offer?\nHow can I contact your team?',
  contact: '',
  color: '#8065AE',
  background: '#FFFFFF',
  textColor: '#25212B',
  avatar: '',
  width: 360,
  height: 520,
  launcher: 56,
  position: 'right',
  radius: 12,
  language: 'English',
  tone: 'Friendly and professional',
  domains: '',
});

/** Reads a stored configuration, filling settings added after it was saved. */
export function readConfig(value: unknown): AgentConfig {
  return agentConfigSchema.parse({ ...defaultConfig, ...(value && typeof value === 'object' ? value : {}) });
}

/** Black or white, whichever reads better on the given colour. */
export function readableOn(color: string): string {
  const n = parseInt(color.slice(1), 16);
  const luminance = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return luminance > 0.6 ? '#1B1B1F' : '#FFFFFF';
}
