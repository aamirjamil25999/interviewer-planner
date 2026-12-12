# Interviewer Planner

React + Vite, Express and PostgreSQL. Practice tools are free to users. No payment provider, subscription or model key is required. Hosting, database, traffic and third-party quotas are separate from the software. This application does not enforce a provider spending cap.

## Local development

Use Node 22 and a local PostgreSQL database. From the repository root run:

```sh
npm ci
npm run install:all
createdb interviewer_planner
cp server/.env.example server/.env
```

For an existing installation keep your own environment file. Set DATABASE_URL to your local PostgreSQL connection string. Use a separate database for previews. The API creates missing tables on startup, including prep_stories, prep_votes, prep_members, prep_events, prep_invites and prep_referrals. Grant admin access using ADMIN_USER_IDS with comma-separated, independently verified account IDs. ADMIN_EMAILS only reserves addresses against new registrations. The existing email/password signup flow does not verify email ownership.

```sh
npm run dev
node --test tests/*.test.js
npm run build
```

Open http://127.0.0.1:5173. The development client proxies the API to port 4000. Production builds write to client/dist and use clean URLs. The Vercel setup serves public HTML routes and admin.html, with /api/* handled by api/index.js. Set SITE_URL to the public origin for production canonical links and the sitemap. The build otherwise uses the Vercel production URL or deployment URL if supplied. Admin is excluded from the sitemap.

## Cost and model behaviour

- English full mocks use a built-in question bank, follow-ups and rubric grading by default. A saved Groq key by itself no longer enables outbound inference. Leave ENABLE_EXTERNAL_AI=false for free-only operation.
- Optional local inference uses LOCAL_MODEL with a locally installed model served on 127.0.0.1:11434, outside Vercel. Nothing is downloaded automatically. Generation or parsing failures fall back to the existing rules. A local model may use substantial memory and CPU.
- The HR practice set uses curated English, Hindi and Hinglish prompts, localized hints and English examples. It uses keyword cues and basic writing checks. Scores cannot predict interviews or hiring decisions.
- The JavaScript lab and selected JavaScript mock questions run with QuickJS WebAssembly inside a disposable Web Worker. Each example gets memory and time limits. Results are for practice and do not replace mock scoring. Other languages use existing review-only mocks.

## Practice and privacy

- /interview-questions lists 74 technical exercises and five HR questions. /company provides 12 independent study packs. They are not official company questions or hiring guides.
- /resume-checker checks text and known skills. Matching and application templates run in the browser. PDF extraction uses the existing /api/cv endpoint. A full mock saves its setup and sends it to the API. Avoid sensitive data on shared devices.
- /interview-planner stores the plan, completed days and activity in this browser. Bookmarks, streaks and device XP are also shared by people using that browser profile. Readiness is an average of recent practice results. Printing supports saving a PDF via the system dialog.
- Camera recordings stay in the tab. Browser speech recognition may use the browser vendor’s servers. Typing remains available. Recording and speech support depend on browser permissions and HTTPS or localhost.
- /interview-experiences accepts account submissions and comments. Review them at /admin before publishing. Published notes omit the author field. Reject personal or confidential information. Instructor-led peer practice uses a shared question and a separate call or in-person conversation.
- /campus offers invite-only group standings, with a random alias and seven-day mock aggregates from joining onward. Keep the group code private. Anyone holding it can join. Referral links give both accounts 30 bonus XP after the referred member signs up and completes a mock. No paid tier exists.
- Admin activity totals count anonymous events, not unique visitors. The activity request carries only an allowlisted event name. Shared visits are counted separately from share actions. Analytics are approximate and skip browsers with Do Not Track enabled.

## Release notes

For an initial rollout, review the preview database, admin access, provider quotas and moderation queue. No automated mail, paid advertising, premium checkout, external tracking accounts, video analysis, peer matchmaking or multi-language code execution is enabled. Use the existing project’s deployment workflow only after reviewing the branch.

## Student hub preview

Open /student-hub for the dashboard. Roadmaps, DSA revision flags, quiz activity, missed topics and application tracking are browser-local and shared by anyone using the same browser profile. The resume draft lives in the page until navigation. Starting a full mock submits the selected details to the API except in the temporary preview, where manual guest mocks use the same built-in question and scoring logic in the current tab. Use sample details in previews.

- Vercel previews use PREVIEW_DATABASE_URL only. Without it, the API uses an isolated in-memory PGlite instance. Requests routed to another instance or after a restart can lose the session and test data. Use a separate test database for persistent group or moderation tests. Preview AI calls are disabled.
- Production uses DATABASE_URL. Remote PostgreSQL verifies TLS certificates. Supply DATABASE_CA in PEM format if your provider requires a private CA. Check the DB connection and ADMIN_USER_IDS before a future production rollout. The first connection installs missing indexes. Plan for database locks on large installations.
- Guest mocks require a browser cookie. Older anonymous mocks without proof of ownership cannot be reopened. Clearing cookies or logging out can end guest access. The original setup now lasts for the tab session. Rate limits are per server process and reset on cold starts.
- Portal links lead to official job and exam sites. Users enter their own application dates. GitHub checks use a direct, unauthenticated browser request for public metadata. Voice features depend on browser support and may use the browser provider. The shared room synchronizes a deadline by link. Certificates and scores are self-practice records.
- Production assets are served from this origin. The CSP pins the inline theme bootstrap, allows the local coding worker and permits connections to GitHub. Optional third-party ads remain blocked. Recalculate the hash after editing the boot script.

Run npm ci at the root and npm ci --prefix client. Run node --test tests/*.test.js and npm run build --prefix client. The preview integration test binds a loopback port and uses an ephemeral database.

## Study library and publishing checks

Open /study-guides for independent cases with answer explanations. The hub links to a weighted CGPA calculator, fixed pay estimate, 30-day challenge, weekly progress printout, quiz links, scripted discussions and a disposable local SQL playground. Download a standalone portfolio from the resume builder. The manifest and service worker support an offline revision document after visiting the hub. No account API response is placed in the offline cache.

The preview stays ad-free. An article placement marker is inert. The build checks links, editorial duplication, selected marketing phrases, verification metadata, the initial JS budget and advertising scripts. Run npm run build --prefix client after editing material. See [Publishing checklist](PUBLISHING.md) before connecting any domain, campaigns or publisher account.

The /account-security screen supports revoking other sessions. Verification and password recovery are optional. They require a site origin, a private SMTP configuration and ENABLE_ACCOUNT_MAIL=true on the server. They are disabled on Vercel previews. Tokens are stored as hashes, expire in 20 minutes and are single use. Configure a real return address and test deliverability, abuse limits and domain authentication in a separate staging environment before enabling mail. No external email is sent by the automated tests.
