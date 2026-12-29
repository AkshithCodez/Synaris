# Working in this repository

Read README.md, docs/PROJECT_CONTEXT.md, docs/DECISIONS.md and docs/MASTER_CHECKLIST.md first. Follow the inventory links to the original M (master) and C (challenge) clauses for your slice. Read the corresponding design and test plan. Keep both source files verbatim. Record later user decisions with date, rationale, affected clauses and supersession in DECISIONS and update all affected specs, diagrams and checklist together.

The owner approved Phase 0B and the 1,000-user architecture. Phase 1F is approved locally. Phase 1G.1 covers repository audit and first project setup guidance only. Work interactively through owner-managed hosted steps. Stop before 2A until 1G review and explicit approval. No paid services without explicit approval. Deliver only the approved slice, with strict TypeScript, reversible migrations, typed contracts, accessible mobile states, privacy tests and feature flags for incomplete modules. Verify commands against the actual manifests. Run npm run validate and npm run test:e2e as described in docs/DEVELOPMENT.md. Document setup when introduced. Never claim a feature until appropriate tests pass. Record commands and evidence beside the checklist entry.

Never let game actions write fitness history. Preserve offline logging and a complete guild-independent Solo path. Keep reward policy versioned on the server, transactions atomic and replay safe, credentials private and public fields explicitly allowed. Test concurrency and RLS with separate users. Keep synthetic fixtures isolated. Verify rights per asset before import. No real-money mechanics, incentive for extra exercise or penalties for medical rest.

For future releases, read decisions D13–D15, docs/CAPACITY.md, docs/OPERATIONS.md and docs/ADMINISTRATION.md. Friends are the alpha cohort only. Keep the approved modular monolith. Treat audience targets and estimates as unverified hypotheses. Use the stage gates, record evidence and preserve independent review of sensitive changes.



<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
