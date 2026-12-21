# Supabase

This directory holds the local configuration for your Supabase project, along with the migrations, functions, and seed data you add over time. Commit it to version control, but leave out local CLI state such as `.temp/` and any file with secrets, like `functions/.env`.

## Local database and RLS tests

Install Docker Desktop and start it before running the local Supabase stack. From the project root:

```sh
npm run db:start
npm run db:reset
npm run db:test
npm run db:stop
```

`db:reset` recreates the local database and applies every migration. The pgTAP suite in `tests/rls_isolation.test.sql` creates disposable users and records inside a transaction, then rolls them back. `finish(true)` makes assertion failures fail the run. The suite tests table-level ownership policies and Storage object metadata policies; it does not upload or download actual file bytes through the Storage API.

Never use `db:test --remote` for these fixtures. Multi-user isolation tests should use the local stack or a dedicated isolated staging project, not production. One-time production checks were explicitly authorized for this project: the SQL Editor run used `BEGIN`/`ROLLBACK`, passed all 50 assertions, and left no fixtures or pgTAP extension; a separate temporary browser harness verified A's Storage API download and B's denial, then deleted the synthetic files. An aggregate query confirmed no test objects remained. This exception is not ongoing authorization.

## Applying migrations to a remote project

Remote schema changes require explicit authorization. Authenticate and link the intended project, inspect its migration history, and preview the deployment before applying:

```sh
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase migration list --remote
npx supabase db push --remote --dry-run
npx supabase db push --remote
```

If a schema was previously applied manually, reconcile only the migration versions that have been independently verified as already present before pushing. Do not mark an unapplied migration as applied to bypass deployment errors. Do not run multi-user or file-access test fixtures against production.

### Run the stage 4 migration in Supabase SQL Editor

The complete SQL for the stage 4 plan/preferences changes is in [`migrations/20261219020000_stage4_plan_preferences.sql`](./migrations/20261219020000_stage4_plan_preferences.sql). For an explicitly authorized manual run:

1. Confirm the SQL Editor is connected to the intended Supabase project and branch.
2. Open a new query and paste the entire migration file.
3. Run it once as a whole; it contains its own transaction.
4. Confirm the editor reports success before opening `/plan` or testing the new actions.

Do not run this migration a second time: its `ALTER TABLE` statements are intentionally not repeatable. A SQL Editor run may not update the Supabase CLI migration history; verify and reconcile that history before any later `supabase db push`.

The stage 4 integration checks are in [`tests/stage4_plan_preferences.test.sql`](./tests/stage4_plan_preferences.test.sql). Run the entire script in one SQL Editor execution after the migration succeeds. It creates synthetic A/B accounts and plan rows inside a transaction, captures all 19 named pgTAP results in transaction-local settings, and returns them in one final `assertion_results` array before rollback. If any assertion fails, run the read-only diagnostics below; do not rerun the migration.

### Browser E2E against the real Supabase project

The default `npm run test:e2e` uses the isolated local HTTP mock. To run the stage 4 browser CRUD against a remote Supabase project, set `E2E_SUPABASE_EMAIL` and `E2E_SUPABASE_PASSWORD` locally to the existing account you want to test. Keep both values out of Git and never use the service-role key. The test logs into the app, creates/edits/archives/reloads a uniquely named plan, verifies it through the authenticated publishable API, then deletes only that exact test plan through the same account's RLS session, including cascaded items. It does not edit preferences or other plans.

For the currently configured production project, the run needs an explicit opt-in in addition to those local account variables:

```sh
NUTRITRACK_E2E_REAL=1 NUTRITRACK_E2E_ALLOW_PRODUCTION=1 npm run test:e2e
```

In real mode Playwright reuses an already-running local app at port 3000 when available, so that server uses the current `.env.local`. The test uses desktop and mobile Playwright projects. If it fails during cleanup, inspect the exact `NutriTrack E2E <project> <uuid>` plan and remove only that fixture. The test creates one temporary plan per project in the selected account.

If a stage 4 assertion fails, [`tests/stage4_schema_diagnostics.sql`](./tests/stage4_schema_diagnostics.sql) is a read-only query that reports column definitions, RPC metadata/grants, and policy names individually. If those checks pass, run the complete [`tests/stage4_runtime_diagnostics.sql`](./tests/stage4_runtime_diagnostics.sql) in one SQL Editor execution. It repeats 13 synthetic A/B ownership and version-cloning checks as named pgTAP assertions inside a transaction. Each TAP line is captured in transaction-local settings and returned as one array in the final row. The RPC-generated plan ID is captured in its own statement before checking the created rows, avoiding a same-statement visibility artifact. The final query depends on state set earlier in the same transaction; do not run that query by itself. The script ends with `ROLLBACK` and does not use a temporary results table.

Run `npx supabase --help` to see what else the CLI can do, or read the [local development guide](https://supabase.com/docs/guides/local-development).

[Supabase](https://supabase.com) is an open source Postgres development platform.
