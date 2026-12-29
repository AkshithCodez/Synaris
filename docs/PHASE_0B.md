# Phase 0B review · 2026-12-28

Local implementation complete for review. Phase 1 has not started. No cloud project, deployment or real user data was used. See [setup and deployment](DEVELOPMENT.md), [decisions D09–12](DECISIONS.md) and [checklist](MASTER_CHECKLIST.md).

## Evidence

| Command | Local result |
|---|---|
| npm run validate | Passed Prettier, ESLint with zero allowed warnings, Next type generation, strict tsc, one Node database suite and optimized Next.js build |
| npm test (part of validate) | Actual migration, backfill, trigger, anonymous denial, two-owner read/update isolation, immutable ID and creation time, rejected invalid names, insert/delete/trigger privilege denial, cascade and rollback/reapply passed in PGlite. Simulated Supabase roles and auth.uid(). |
| npm run test:e2e | 5/5 passed in headless Edge against production build. Protected routes, invalid cookie, missing config, failed then successful OTP, private profile read, secure cookies, navigation, logout, manifest/icons and public-only offline fallback. Auth and profile HTTP responses came from a test-only loopback provider. |
| axe via Playwright | No detected WCAG 2.0/2.1 A/AA violations in the scanned desktop login and mobile Home states. Manual and device testing remain. |

Production-build screenshots with synthetic identity only. [Mobile sign-in](previews/login-mobile.png) · [Mobile Home](previews/shell-mobile.png) · [Tablet sign-in](previews/login-tablet.png) · [Desktop sign-in](previews/login-desktop.png) · [Desktop Home](previews/shell-desktop.png).

## File inventory relative to Phase 0A

- Added package.json, package-lock.json, tsconfig.json, next.config.ts, postcss.config.mjs, components.json, eslint.config.mjs, playwright.config.ts, .env.example, .prettierignore, .gitignore, .gitattributes and .github/workflows/ci.yml.
- Added src/app layout, globals, loading, error, manifest, actions, login page and form, and [[...section]] page. Added src/proxy.ts, src/lib/{brand,config,supabase,utils}.ts, src/components/{brand,pwa}.tsx and ui/{button,states}.tsx.
- Added public/ascent.svg and mark.svg, two PNG install icons, sw.js and offline.html. Original illustration and app mark, locally packaged fonts and Lucide icons. No fitness datasets.
- Added [profile SQL](../supabase/migrations/20261228000100_private_profiles.sql), [manual rollback](../supabase/rollback/20261228000100_private_profiles.sql), tests/profiles.test.mjs, tests/auth-fixture.mjs and tests/browser/shell.spec.ts. Only one new table. The owner UUID is the indexed primary key and Auth foreign key. Owner SELECT and display-name UPDATE only.
- Added docs/DEVELOPMENT.md, this report and five docs/previews PNG files. Updated README, AGENTS, project context, architecture, decisions, game mechanics, security, API, schema, UI, testing, roadmap and checklist. Both original briefs remain intact.

## Implementation choices and outstanding gates

Single npm app, native accessible controls with shadcn/ui configuration and local variant components, closed email-code pilot, server-only session boundary. The service worker stores only a generic offline document. Domain flags and tables arrive with their features. The Play tab reserves every social and RPG destination. No sample workouts, XP or game actions appear.

Before real use configure project-wide signup restrictions, SMTP and email templates, apply migration and verify two real users, invalid and expired sessions, token refresh and backup recovery. CI workflow is configured but has not run on GitHub. Test mobile installation on physical devices. ESLint 9 is deprecated upstream and retained for the installed React plugin peer range. Revisit the lint stack when compatible. No Phase 1 work until review.
