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

- The app is a static single-page TanStack Start sales experience; keep presentation under `src/components/agro-forca` and optional Yampi, video, site URL, and Meta Pixel settings in `src/config/agro-forca.ts`, because the migrated source has no backend.

## Deploy na Vercel

- `vite.config.ts` fixa `nitro: { preset: "vercel" }`: o build (`npm run build` ou `bun run build`) gera `.vercel/output` no formato Build Output API, com SSR em função serverless e estáticos em `.vercel/output/static`. Na Vercel, framework preset **Other**, sem vercel.json — o output já traz rotas e cache de `/assets`.
- O preset é ignorado dentro de builds da Lovable (eles fixam o deles), então não quebra o sync.
- Gerenciador de pacotes: **bun** (bun.lock commitado; package-lock.json é gitignored). A Vercel detecta bun.lock automaticamente.
- Variáveis de ambiente `VITE_*` configuram checkout Yampi, links dos kits, WhatsApp, dados da empresa, SITE_URL (canonical/OG) e META_PIXEL_ID.
- `vite preview` NÃO serve o build do preset vercel (procura layout `.output`); para validar, invoque `.vercel/output/functions/__server.func/index.mjs` diretamente com node.
