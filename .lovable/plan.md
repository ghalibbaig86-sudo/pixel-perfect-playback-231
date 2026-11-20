# Business AI Agent Builder

## Goal
Make the Agent section a place where you describe your business in chat, create a customer-support chatbot, customize it, test it, and install it on your website. Each business owns its agents and connections; website customers do not need to sign in.

## 1. Finish the current foundation
- Repair the current Calendar and chat errors reported by the app checks.
- Complete the Calendar page and collapsible sidebar without replacing the reference-inspired design.
- Add the missing Agent page, sign-in/sign-up, password recovery, and editable name/photo profile.
- Keep your conversation with the builder as one conversation saved in your account.

## 2. Create agents through chat
- Ask for business name, website, customer-support goals, tone, language, FAQs, and escalation contact.
- Generate a proposed agent with welcome message, instructions, suggested questions, and support boundaries.
- Show the proposal before saving it; creating an agent opens its builder.
- List saved agents with draft/live status and actions to open, duplicate, archive, or delete with confirmation.

## 3. Complete text-chat builder
Use a settings area beside an interactive preview, with these sections:
- **Identity:** agent name, business name, avatar/logo, welcome message, starter questions.
- **Appearance:** header, background, message and text colors; light/dark appearance; chatbot width/height; launcher icon or uploaded image; small/medium/large launcher; bottom-left/right placement; spacing and corner style.
- **Behavior:** tone, language, support instructions, fallback reply, lead capture, human handoff/contact, and when the bot should decline or ask for clarification.
- **Knowledge:** editable FAQs, business text, public website page imports, and text/PDF uploads, with processing status, retry, and removal. Answers should use the selected business knowledge rather than invent policies.
- **Testing:** resettable test conversation, loading/error states, and source references when an answer uses imported knowledge.
- **Save and install:** unsaved-change warning, draft save, publish/update, allowed website domains, shareable test page, and copyable website embed snippet. Publishing an agent does not automatically publish the Lovable app.
- **Activity:** visitor conversations and captured leads, basic usage totals, and a bot pause control.

## 4. Website URL preview
- Enter a public website URL and test the customized widget beside/over a preview of that website.
- Preview appearance changes immediately and test real AI replies.
- If the website allows embedding, show it in a sandboxed frame. If it blocks embedding, show a clear fallback using a neutral website preview and provide installation instructions to test on the actual site.
- Entering a URL cannot install a chatbot on a website; the site owner must add the embed snippet. Do not bypass a site's security restrictions.

## 5. Separate business connections
- Provide a Connections section with permission/status indicators and explicit setup steps, never pretend an unconnected service works.
- **Google Sheets:** each signed-in business owner authorizes their own account, chooses a spreadsheet and fields, and enables approved lead logging/read actions.
- **Gmail:** each owner authorizes their own mailbox; select permitted support email actions. Do not expose private inbox contents to public customers.
- **Google Calendar:** each owner authorizes their own calendar, chooses booking rules, and enables availability/booking with customer confirmation.
- Google authorization requires workspace OAuth client setup before these features can be activated. Credentials remain private and connections are isolated by business.
- **WhatsApp later:** reserve channel configuration and reuse the agent's knowledge/behavior. The available per-user connector catalog does not list WhatsApp, so a multi-business WhatsApp onboarding path must be confirmed separately before implementation. Do not substitute one shared workspace account. Meta business authorization and number verification cannot be skipped; only the customer chat is sign-in-free.

## 6. Voice later
- Reserve a Voice section, clearly inactive until implemented.
- A later phase adds two-way spoken conversation, microphone permission, captions, voice choice, mute/end controls, and the same authorized business actions.
- Do not label an inactive microphone or simulated voice as working.

## Technical approach
- TanStack routes for the agent list, dedicated agent builder, public test/widget, and account pages; preserve the existing public URLs.
- Lovable Cloud stores owner-scoped agents, draft/published configurations, knowledge sources, visitor sessions/messages, leads, and activity.
- Keep the builder conversation separate from visitor conversations and test sessions. Use the selected single-conversation history for the builder, not a thread sidebar.
- Use Lovable AI server-side for agent creation and grounded customer replies, with AI Elements for chat display. Adapt typed Gateway streams to the UI protocol and preserve full conversation history.
- Public widget access uses published safe configuration and scoped visitor sessions. Owner settings, private knowledge, leads, and service credentials stay protected. Validate domains and inputs; browser origin checks alone are not authentication.
- Keep draft previews separate from the published bot; use only explicitly enabled connector actions and confirm external writes such as bookings or emails.
- Add the expanded builder tasks to the project roadmap when implementation resumes; plan mode permits only this plan file to change.

## Delivery and verification
1. Repair the foundation and ship the agent creation, editor, knowledge, real text chat, URL preview, and embed flow.
2. Activate Google actions when owner authorization and workspace client setup are available.
3. Add voice and multi-business WhatsApp in later phases after their setup is resolved.

Test owner isolation, saved settings after reload, creation through chat, draft versus live behavior, a visitor conversation without sign-in, lead read-back, URL preview fallback, and all enabled external actions. Verify the sidebar and Calendar as part of the same work. Report voice, WhatsApp, and any unconfigured Google connections as not yet active.