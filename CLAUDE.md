# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Purpose

This repo serves two coexisting purposes:

1. **Agent Skills practice ground** — A teaching repo for the "Build with AI" workshop. Skills (prompt scripts) live mirrored across `.agent/skills/`, `.agents/skills/`, `.claude/skills/`, `.cursor/skills/`, `.github/skills/`, `.opencode/skills/`, etc. Editing one is usually not enough — keep the copies in sync if a skill needs to apply across tools. The Node.js side (`src/skills/echo.js` + Jest test) is intentionally full of ESLint violations: it's a fixture for the `gen-test-cases` and lint-related practice flows, **do not "fix" the violations**.
2. **Vehicle Management System (VMS) MVP** — A React 18 + Vite SPA living alongside the skills, implementing the OpenSpec change `add-vehicle-management-system` (now archived under `openspec/changes/archive/2026-05-08-add-vehicle-management-system/`). The full spec/design/tasks for the VMS are in that archive directory and in `openspec/specs/{auth,vehicles,employees,dashboard,app-shell,mock-api}/spec.md`.

## Commands

```bash
npm run dev          # Vite dev server on http://localhost:5173 (auto-opens)
npm run build        # Vite production build → dist/
npm run preview      # Preview the production build
npm run lint         # ESLint over the whole repo
npm run lint:fix     # ESLint with autofix
npm test             # Jest (uses --experimental-vm-modules for ESM)
npm run test:watch   # Jest watch mode

# Run a single test file
node --experimental-vm-modules node_modules/.bin/jest src/skills/__tests__/echo.test.js

# First-time setup after npm install (generates public/mockServiceWorker.js)
npx msw init public/ --save
```

A husky `pre-commit` hook runs `npm run lint` and `npm test` **in parallel** and prints both outputs in labelled sections. If either fails the commit is blocked. Don't bypass with `--no-verify` — fix the underlying issue.

Node `>=20` is required (`package.json#engines`). The project is ESM (`"type": "module"`).

## Architecture

### Frontend (VMS)

- **Entry point**: `src/main.jsx` boots MSW *before* mounting React. The mock service worker must successfully register (or fail noisily) before any component renders, otherwise `/api/**` calls go to the real network.
- **Path alias**: `@/` → `src/` (configured in both `vite.config.js` and `jsconfig.json`). Always import via `@/...`, not relative paths.
- **Routing** (`src/App.jsx`): Single React Router v6 tree. Public route: `/login`. Everything else is wrapped in `<ProtectedRoute><AppLayout /></ProtectedRoute>` — `ProtectedRoute` redirects unauthenticated users to `/login`; admin-only pages use `RoleGuard` to redirect to `/forbidden`.
- **Auth state**: `AuthContext` (`src/contexts/AuthContext.jsx`) is the only global Context. It hydrates from localStorage on init, exposes `login`/`logout`/`isAdmin`/`isAuthenticated`. The token format is `mock-token-<role>-<timestamp>` — MSW handlers parse the role straight out of it (`src/mocks/auth-middleware.js`), there's no real signing.
- **Server state**: `@tanstack/react-query` (`src/lib/queryClient.js`) — never store fetched lists in component state, use queries.
- **API access**: Always go through `apiFetch` in `src/lib/api.js`. It injects the bearer token, throws `ApiError` on non-2xx, and on `401` clears localStorage + toasts + redirects to `/login`. This 401 handling lives in the fetch wrapper, **not** in components — don't duplicate it.
- **Forms**: `react-hook-form` + `zod` resolvers, rendered through shadcn's `Form` primitives in `src/components/ui/form.jsx`.
- **UI**: shadcn/ui (copy-in pattern, components live in `src/components/ui/`) + Tailwind CSS. Adding a new shadcn component: run the shadcn CLI per `components.json` config, don't hand-roll. `cn()` utility is in `src/lib/utils.js`.

### Mock backend (MSW)

`src/mocks/` is the entire "backend" — there is no real server. Structure:

- `browser.js` — `setupWorker` instance loaded by `main.jsx`.
- `db.js` — In-memory data (`vehicles`, `employees`, `users`). **Resets on page refresh** — this is intentional, don't add persistence.
- `auth-middleware.js` — `requireAuth` / `requireAdmin` helpers that every protected handler should call.
- `handlers/{auth,dashboard,vehicles,employees}.js` — REST handlers under `/api/**`, aggregated in `handlers/index.js`.

When adding an endpoint: add the handler in the right file, ensure it's exported and re-exported through `handlers/index.js`, and use the auth helpers — don't reinvent role checking.

### Skills practice (`src/skills/`)

`src/skills/echo.js` is **deliberately broken code** — it contains intentional ESLint violations (`no-var`, `eqeqeq`, `no-console`, etc.) that the workshop uses as exercise material. The ESLint config (`eslint.config.js`) treats `src/skills/**` as Node-globals scope, separate from the React frontend rules. If a lint command surfaces violations there, that's expected — only fix them when the workshop task explicitly says to.

## OpenSpec workflow

This repo uses the OpenSpec experimental artifact workflow. Active changes go under `openspec/changes/<slug>/`; archived ones move to `openspec/changes/archive/YYYY-MM-DD-<slug>/`. The corresponding specs (after archive/sync) live in `openspec/specs/<capability>/spec.md`. Skills exist for each step (`opsx:propose`, `opsx:apply`, `opsx:verify`, `opsx:archive`, etc.) — invoke them rather than editing OpenSpec artifacts by hand.
