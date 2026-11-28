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
- The app opens straight on the console: / is a redirect to /analyse, there is no landing page, and every console page renders inside AppShell. Why: the user removed the landing page, and root URLs must keep working.
- UI ported from the Biltu-Samanta/VPN-security Next.js frontend: feature logic lives in src/lib (api, jobs, sessions…), page bodies in src/views, thin TanStack route files in src/routes. Why: keeps backend contracts identical to the original repo.
- Backend URL comes from VITE_API_BASE (.env sets the hosted backend; unset falls back to http://127.0.0.1:8001 for a local uvicorn); all calls go browser → FastAPI directly, so every console origin must be listed in the backend's SHYLDX_CORS_ORIGINS. Why: the backend is the user's own Python service.
- Page navigation from views uses useAppRouter (src/lib/nav.ts) so Next-style push(href) with query strings keeps working.
- tsconfig strict index/optional flags are relaxed because the ported code was written without them.
- React Bits HoldButton uses the shared Button primitive and semantic CSS tokens; capture deletion stays in RecentCaptures through deleteJob. Why: reusable hold interactions must not duplicate API or operator-token logic.
- React Bits RotatingText is isolated in its own component and stylesheet, used only by the sidebar branding, with a fixed-width descriptor slot and reduced-motion support. Why: branding animation must not shift navigation or affect other screens.
- Aceternity effects stay presentation-only: encrypted text initializes deterministically for hydration, and spotlight lazily loads its canvas behind content and honors reduced motion. Why: preserve SSR, readable controls, and existing API contracts.
- React Bits GlassSurface retains the supplied JavaScript renderer with a typed declaration and theme tokens; use its semantic main element and natural-height content wrapper only for the console panel. Why: preserve the uploaded refraction behavior without changing page layout or API logic.
- Uiverse theme switch (old-falcon-20) lives in src/components/ThemeSwitch.tsx with its stylesheet scoped under .shyldx-theme, sized in em via font-size, and colours taken from semantic tokens; it drives useTheme() and nothing else. Why: the generic Uiverse class names must not collide with console styles and the theme source stays single.
- Uiverse folder card lives in src/components/FolderButton.tsx (scoped .shyldx-folder, sized via font-size) as a real button; UploadDrop keeps its file input and analyse logic. Why: presentation-only swap, upload contract unchanged.
- Uiverse square loader (slimy-tiger-93) lives in src/components/LoaderSquares.tsx with its stylesheet scoped under .shyldx-loader, sized in em via font-size and coloured with currentColor; it only marks pending work and never changes request logic. Why: keep the animation isolated and reusable without touching API contracts.
- Skeleton loading screens live in src/components/Skeleton.tsx and copy the layout of the content they stand in for; their shimmer is declared in src/styles.css inside @layer utilities. Why: a loading state must not shift the page when data lands, and an unlayered rule would beat a skeleton's own rounded-* utilities.
- Uiverse fuzzy-owl-53 button lives in src/components/FuzzyButton.tsx (FuzzyButton/FuzzyLink), coloured with ink and brand tokens; used for Reports actions. Why: presentation-only, export logic unchanged.
- Animate UI PageTransition wraps only the routed Outlet inside AppShell, with router view transitions enabled and sidebar links tagged nav-forward/nav-back; reduced motion uses fade. Why: animate page content without moving persistent navigation or changing backend contracts.
- Remediation snippets use the shared CodeBlock with Animate UI writing/copy primitives and existing ink tokens; copy and download always use the original full text. Why: keep animated presentation separate from packet evidence and API contracts.
