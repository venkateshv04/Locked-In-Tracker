# Locked In

A personal fitness competition for a group of friends. Use Vercel Hobby and a dedicated Supabase Free project. Google Cloud only handles Google OAuth. No Cloud Run, scheduled jobs, SMS, paid food APIs or custom domain are required.

## Try it locally

Use Node 22. Run `npm ci`, `npm run build` and `npm start`. Open http://127.0.0.1:4173 and choose Explore demo. Use the avatar to switch accounts. This loopback preview stores fictional accounts in preview.json and never connects to your Supabase project. Never expose it through a tunnel. Vercel uses api/locked.js instead.

## Deploy once

1. Use the [existing Supabase project](https://supabase.com/dashboard/project/mzsmzksgdedgtqvmrmhp). The app uses Auth and a private Postgres schema. No need to expose tables or run SQL. Its URL and publishable key are configured in backend.js. Only override SUPABASE_URL and SUPABASE_KEY together if changing projects or replacing the publishable key.
2. In a private Git repository, include the source directory and package-lock.json. Exclude node_modules, dist, preview files, secrets and screenshots. Import the repository into a personal Vercel Hobby account. Select Vite and keep the project root at the folder containing package.json. Use Node 22, build command npm run build and output dist. The root api folder must be included. Uploading dist alone will omit authentication and storage.
3. Set the following in Vercel project settings, Environment Variables, Production. Redeploy after changing any value.

| Name | Value |
| --- | --- |
| DATABASE_URL | Sensitive. Under Connect, copy the **Transaction pooler** URI on port 6543. Replace [YOUR-PASSWORD] including brackets with your URL-encoded database password. Preserve the exact pooler host and postgres.project-ref user. Use the plain URI without SSL query parameters. TLS verification is enabled in code. |

Never use a service role key for SUPABASE_KEY. Never prefix DATABASE_URL with VITE_ or commit it. The first authenticated request creates the locked_in schema and state table. The database role needs creation rights. Use the dedicated project's pooler credentials only.

4. Copy your stable production URL, such as https://your-project.vercel.app. In Supabase Authentication → URL Configuration set Site URL to that URL and allow the same URL with a trailing slash in Redirect URLs. Avoid wildcard redirects. The Google OAuth redirect URI for this project is https://mzsmzksgdedgtqvmrmhp.supabase.co/auth/v1/callback.
5. In Supabase Authentication → Providers → Google, copy the callback URL. In [Google Auth Platform](https://console.cloud.google.com/auth/clients?project=gen-lang-client-0926961633) use Workspace2. Set up branding and an external audience if needed. Create a separate **Web application** OAuth client for Locked In. Add the Vercel origin to Authorized JavaScript origins and the exact Supabase callback to Authorized redirect URIs. Use basic identity scopes only. While in testing, add friends as test users if required. Avoid changing other applications' clients.
6. Paste the client ID and secret in the Supabase Google provider settings and enable Google. Disable unused sign-in providers. Keep new user sign-ups enabled. Never share the secret in chat or in source.
7. Visit the production URL and sign in. Create an approval room, open its invite in a different browser profile with another Google account and request access. Approve from Room. Verify the second user sees the room and saved data after refresh. Check Google redirect settings for sign-in errors and Vercel function logs for database errors.

[Supabase Google instructions](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) · [Pooler guidance](https://supabase.com/docs/guides/database/connecting-to-postgres/serverless-drivers) · [Vercel Hobby limits](https://vercel.com/docs/plans/hobby) · [Supabase Free](https://supabase.com/kb/faqs/platform/free-postgres-for-side-projects)

## Rules and limitations

- Plans and logs are personal within each room. All fitness data in a room is visible to every member. An open invite can be forwarded. Use approval for sensitive groups.
- Midnight IST ends a day. Yesterday remains editable until the next midnight. A checked exercise or finalized nutrition log counts for the combined streak. Draft meals, setting a target and weighing in do not. A planned gym holiday skips a missed day even if diet goes unlogged, and earns no gym points. The first five missed required days each month preserve the streak. The next miss resets it. Corrections recalculate history.
- Daily maximum is 100. Enabled trackers split this equally. Completed exercises earn a proportional share, rounded to nearest integer. Diet splits equally between calories and protein. Calories must reach the gain minimum or stay within the loss ceiling. Protein needs to reach the minimum. Only finalize a complete day. There are no extra points for large deficits, surpluses or records.
- Nutrition estimates are editable approximations for healthy adults. [HealthifyMe](https://www.healthifyme.com/blog/health/calorie-calculator/) describes using resting energy and an activity multiplier. This app uses [Mifflin–St Jeor](https://pubmed.ncbi.nlm.nih.gov/2305711/) with activity factors 1.2, 1.375, 1.55 and 1.725 and a configurable target initially offset by 250 kcal. Protein defaults to 0.8, 1.2, 1.6 or 1.6 g/kg by activity. [NIH](https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-HealthProfessional/) describes athlete ranges. These are design defaults, not HealthifyMe's proprietary algorithm or clinical advice.
- The app uses a single transaction-locked JSON document in Postgres for a small group. It refreshes on focus, changes and every 90 seconds while active. For larger use, split into per-room and per-day records and paginate history before response size or concurrency becomes an issue. Challenges are social posts. Notifications are in-app only. Free quotas may pause service and Supabase may pause inactive projects.
- Run npm test for rule and access checks. For browser checks install Playwright Chromium and run npm run smoke. The smoke test uses an isolated file and port 4199. BROWSER_PATH may point at an existing Chromium executable.

