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

For an existing installation keep your own environment file. Set DATABASE_URL to your local PostgreSQL connection string. Use a separate database for previews. The API creates missing tables on startup, including prep_stories, prep_votes, prep_members, prep_events, prep_invites and prep_referrals. Use ADMIN_EMAILS only for accounts you control and have already registered. The existing email/password signup flow does not verify email ownership.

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
