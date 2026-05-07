# Family Dashboard

A PWA family life dashboard with a customizable card-and-tab editor. Built for daily phone use and a wall-mounted kitchen display.

## Stack

- **Frontend** — Vite + React + TypeScript + Tailwind, dnd-kit for the editor, MapLibre for the family map, vite-plugin-pwa for installability
- **Backend** — FastAPI + APScheduler
- **Database / Auth** — Supabase (Postgres + Auth + RLS)
- **Hosting** — Vercel (frontend) + Railway (backend) + Supabase free tier

## Repository layout

```
backend/            FastAPI app, routers, scheduler, scripts
frontend/           Vite + React PWA
supabase/           SQL migrations and seed
data/               Static data files (e.g. cfm_2026.json)
```

## Local setup

### 1. Supabase

1. Create a project at <https://supabase.com>
2. In the SQL editor run `supabase/migrations/0001_init.sql`
3. Run `supabase/seed.sql` to create the Home tab with three placeholder cards
4. Copy the project URL, anon key, service-role key, and JWT secret

### 2. Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env       # fill in Supabase keys
python -m backend.scripts.hash_pin 1234   # paste output as PANIC_PIN_HASH
uvicorn backend.main:app --reload --port 8000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env       # add VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

The Vite dev server proxies `/api/*` to the backend at `http://localhost:8000`.

## Customization model

- **Home** is permanent (`is_pinned`); rename allowed, delete is blocked server-side
- Any other tab is user-created (e.g. "Riley", "Finance") and freely editable or deletable
- **Edit mode** (pencil icon) puts the active tab into a draft buffer:
  - drag to reorder cards (dnd-kit)
  - resize via the size dropdown (`sm` / `md` / `lg` / `xl`)
  - configure (gear) opens a JSON editor; per-block forms ship in later phases
  - delete (trash) removes a card from the draft
  - **+ Add card** opens the block picker, populated automatically from the block registry
  - **Save** persists every change; **Cancel** discards the draft

## Adding a new card type

1. Create `frontend/src/blocks/MyCard.tsx` — export a `BlockDefinition` with a Zod config schema
2. Register it in `frontend/src/blocks/registry.ts` (one line)
3. (Optional) Add a backend endpoint if it needs new data

That's it — the new card appears in **+ Add card** for any tab.

## Themes

Four themes ship in Phase 0: `light`, `dark`, `parchment`, `calm`. Tokens live in `frontend/src/styles/themes.css`. Add a new theme by adding a `[data-theme="name"]` block and listing it in `frontend/src/lib/theme.ts`.

## Auth

- Supabase magic-link auth — each family member enters their email once per device and gets a long-lived session
- Sensitive operations (Edit Mode, finances) are gated by a panic PIN verified server-side via bcrypt
- Backend keeps every third-party token; the frontend never sees them
- RLS is enabled on every table — see `supabase/migrations/0001_init.sql` for policies

## Phase 0 status

This branch ships the foundations: scaffold, auth, RLS, block registry, edit mode, tab management, theme system, and three placeholder blocks. Real integrations (Calendar, Weather, YNAB, Oura, OwnTracks, etc.) land in Phase 1+.
