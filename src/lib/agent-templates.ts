import type { AgentConfig } from './agent-config';

export type AgentTemplate = { id: AgentConfig['role']; title: string; summary: string; preset: Partial<AgentConfig> };

export const agentTemplates: AgentTemplate[] = [
  {
    id: 'support',
    title: 'Customer support',
    summary: 'Answers common questions and hands off to your team.',
    preset: {
      role: 'support',
      welcome: 'Hi! How can we help you today?',
      instructions: 'Answer customer questions using the business knowledge. If unsure, offer to contact the team. Never invent prices or policies.',
      questions: 'What services do you offer?\nWhat are your opening hours?\nHow can I contact your team?',
    },
  },
  {
    id: 'sales',
    title: 'Sales assistant',
    summary: 'Helps visitors pick the right product or plan.',
    preset: {
      role: 'sales',
      welcome: 'Hi! Looking for something in particular? I can help you choose.',
      instructions: 'Ask what the visitor is looking for, then recommend the best matching product or service from the business knowledge. Only quote prices that appear in the knowledge.',
      questions: 'What do you recommend for me?\nWhat does it cost?\nHow do I order?',
    },
  },
  {
    id: 'leads',
    title: 'Lead qualification',
    summary: 'Collects contact details and what the visitor needs.',
    preset: {
      role: 'leads',
      welcome: 'Hi! Tell me a little about what you need and we will get back to you.',
      instructions: 'Find out what the visitor needs, their timeline and their budget if they are happy to share it. Summarise what you learned and tell them the team will follow up.',
      questions: 'I would like a quote\nCan someone call me back?',
      leadCapture: { enabled: true, name: 'required', email: 'required', phone: 'optional', company: 'off', privacy: 'We only use your details to follow up on this conversation.' },
    },
  },
  {
    id: 'booking',
    title: 'Appointment booking',
    summary: 'Takes booking requests for your team to confirm.',
    preset: {
      role: 'booking',
      welcome: 'Hi! Would you like to request an appointment?',
      instructions: 'Collect the service the visitor wants and their preferred day and time. Make clear that this is a request and the team will confirm it. Never say an appointment is booked.',
      questions: 'I would like to book an appointment\nWhat times are available?',
      leadCapture: { enabled: true, name: 'required', email: 'optional', phone: 'required', company: 'off', privacy: 'We only use your details to confirm your appointment.' },
    },
  },
];
