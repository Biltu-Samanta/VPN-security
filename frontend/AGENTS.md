<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## ShyldX console

- UI ported from the Biltu-Samanta/VPN-security Next.js frontend: feature logic lives in src/lib (api, jobs, sessions…), page bodies in src/views, thin TanStack route files in src/routes. Why: keeps backend contracts identical to the original repo.
- Backend URL comes from VITE_API_BASE (.env sets the hosted backend; unset falls back to http://127.0.0.1:8001 for a local uvicorn); all calls go browser → FastAPI directly, so every console origin must be listed in the backend's VAULTSCOPE_CORS_ORIGINS. Why: the backend is the user's own Python service.
- Page navigation from views uses useAppRouter (src/lib/nav.ts) so Next-style push(href) with query strings keeps working.
- tsconfig strict index/optional flags are relaxed because the ported code was written without them.
