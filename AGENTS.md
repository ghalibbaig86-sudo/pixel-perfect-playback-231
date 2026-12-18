<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep account identity in the shared AccountProvider with one auth-state subscription so sign-in, profile, and sign-out controls stay synchronized.
- Business agents keep draft and published configurations separately; visitor endpoints must reject unpublished, paused, or archived agents and return only appearance fields publicly.
- Customer chat uses a public server route with server-held business knowledge; owner previews require a verified owner token.
- Agent detail routes use a non-nested file route so the overview does not render in place of the builder.
- Use the Gateway SDK's native Responses stream and adapt its text events to the AI Elements UI-message protocol.
- Publishing writes an immutable agent_versions snapshot before changing the live configuration, so a failed publish leaves the live agent untouched; restoring a version copies it into the draft only.
- FAQs, knowledge sources and lead-capture settings live inside the agent configuration so the draft/published split covers them without extra tables.
- Agent prompt, readiness and lead rules are pure modules in src/lib (agent-prompt, agent-readiness) shared by the builder and the visitor route, and covered by tests.
- The unified Messages inbox reads owner-scoped, paginated agent_visitors through authenticated server functions; existing records are website-only because channel previews are never persisted.
