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
