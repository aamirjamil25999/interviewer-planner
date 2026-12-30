# Interviewer Planner · Domain aur ads launch checklist

**Current decision** — Vercel preview sirf testing ke liye hai. Is build mein AdSense, Auto ads, Meta Pixel aur paid campaign off hain. Publisher approval, Google Search indexing aur ad campaign approval alag decisions hain. Koi automatic approval guarantee nahi hai.

## 1. Domain lene se pehle

- [ ] Final host ke rules check karo. [Vercel Fair Use](https://vercel.com/docs/limits/fair-use-guidelines) AdSense ko commercial use maanta hai. [Hobby terms](https://vercel.com/legal/terms) padho. Custom domain lagane se hosting plan ki restriction nahi badalti. Zero-budget testing mein ads off rakho.
- [ ] Original exercises ko kisi subject expert se read aur solve karwao. Example code, outputs, dates aur answers verify karo. Draft, reviewer, sources aur update date ka record rakho. Build checks external plagiarism detect nahi karte.
- [ ] TCS aur Infosys material ko independent preparation ke roop mein dikhao. Company affiliation, guaranteed placement, leaked papers, official certificate aur “100% ATS pass” jaise claims mat karo. [Google Publisher Policies](https://support.google.com/publisherpolicies/answer/10502938?hl=en) aur [dishonest behaviour](https://support.google.com/publisherpolicies/answer/10436828?hl=en) check karo.
- [ ] Community posts aur replies publish karne se pehle personal information, spam, copyrighted tests aur confidential interviews check karo. Reports ke liye contact channel monitor karo. [Google UGC guidance](https://support.google.com/adsense/answer/1355699?hl=en)
- [ ] Ek hi answer ko company ka naam badal kar dozens of pages par publish mat karo. [Replicated content](https://support.google.com/publisherpolicies/answer/11190248?hl=en) aur [Search spam policies](https://developers.google.com/search/docs/essentials/spam-policies) dekho.

## 2. Public website taiyaar karna

- [ ] Domain par valid HTTPS, one canonical origin aur working redirects verify karo. Vercel preview, temporary database aur real user accounts alag rakho. Production mein persistent DB, TLS trust, verified ADMIN_USER_IDS aur backup restore test zaroori hain.
- [ ] About, Contact, Privacy aur Terms ko actual operator, support inbox, data retention, deletion workflow aur vendors ke hisaab se finalise karo. GitHub issues public hain. Personal details public issue mein mat maango. Set VITE_CONTACT_EMAIL to a monitored public support alias. Test the private channel before accepting real users.
- [ ] Preview URLs ko campaign ya site review ke liye submit mat karo. Signed-out mobile se final page khol kar ad copy se landing page tak test karo. No login wall, broken redirect, forced download, fake urgency or empty page. Check the visible text with JavaScript off too.
- [ ] Production build environment mein SITE_URL ko final HTTPS origin set karo. Search Console ka HTML verification token GOOGLE_SITE_VERIFICATION mein daalo, ya DNS verification use karo. Non-Vercel production builds ke liye SITE_ENV=production use karo. [Verify ownership](https://support.google.com/webmasters/answer/9008080?hl=en), phir /sitemap.xml submit karo. Search Console AdSense approval ka substitute nahi hai.
- [ ] Run node --test tests/*.test.js and npm run build --prefix client. Inspect /robots.txt, canonical URLs, indexed pages and private pages. Review-only and session routes stay out of the sitemap. Preview pages include noindex. Search exclusions do not replace authentication or exempt pages from publisher review.
- [ ] For a free manual performance check, use Chrome Lighthouse on mobile and inspect loading, layout movement and interaction latency with and without ads. The build checks compressed entry JS only. Ad scripts can make a previously fast page slow.

## 3. Website par ads dikha kar earning

- [ ] [AdSense eligibility](https://support.google.com/adsense/answer/9724?hl=en) check karo. Applicant 18+ ho, site par control aur original, useful material ho. Fixed traffic ya article count ko approval guarantee mat samjho.
- [ ] Hosting commercial use allow karti ho tabhi COMMERCIAL_HOSTING_CONFIRMED=yes set karo. AdSense mein final website add karo. Account se mila real ca-pub ID ADSENSE_CLIENT mein set karo. Ye build-only settings hain. Preview mein ye apply nahi hoti.
- [ ] Rebuild karke homepage ka google-adsense-account meta tag aur root /ads.txt verify karo. Generated DIRECT line sirf apne direct Google account ke liye hai. Google ke account instructions se compare karo. [Site review](https://support.google.com/adsense/answer/7584263?hl=en) aur [ads.txt](https://support.google.com/adsense/answer/12171612?hl=en) follow karo. Verification se ad delivery shuru nahi hoti.
- [ ] Privacy notice mein actual ad vendors, cookies, data use, prior visits, choices aur opt-out links add karo. [Google disclosures](https://support.google.com/adsense/answer/1348695?hl=en) dekho. Applicable region aur age requirements review karo. EEA, UK aur Switzerland mein personalised ads ke liye [Google-certified CMP integrated with TCF](https://support.google.com/adsense/answer/13554116?hl=en) chahiye. Consent withdraw karne ka option test karo. Students ki age assume mat karo.
- [ ] Approval aur consent setup ke baad separate implementation release karo. Candidate markers sirf React, Java aur internship guides ke article sections ke beech hain. Markers blank hain. Start with one clearly labelled “Advertisement” in a reserved area away from controls. Manual placements use karo. Sitewide auto ads aur overlays off rakho. The current CSP blocks the AdSense loader in browsers. The build retains it in public, indexable documents. Update narrowly for the reviewed vendor setup on isolated article documents. Keep scripts out of signed-in contexts, even after navigation. Never relax the entire app’s security policy.
- [ ] Private CV, email, salary inputs, interviews, reports, login, account, admin, calculator forms, submit/download controls, offline pages aur community feeds ko ad-free rakho. Advertising tags ko user data, private URLs, interview answers ya profile details pass mat karo. [Ad placement](https://support.google.com/adsense/answer/1346295?hl=en) aur [inventory quality](https://support.google.com/publisherpolicies/answer/11112688?hl=en) dekho.
- [ ] Khud ads click mat karo. Doston, XP, rewards, bots, traffic exchanges ya forced refresh se clicks/impressions mat badhao. [AdSense policies](https://support.google.com/adsense/answer/48182?hl=en) follow karo. Policy Center aur traffic quality monitor karo. Agar warning aaye, affected placement rok kar cause fix karo aur official review process use karo.

## 4. Google Ads ya Meta se website promote karna

Yeh paid acquisition hai. Ismein advertiser budget kharch karta hai. Abhi koi campaign create nahi hua.

- [ ] A safe starting message is “Practise React interview questions with worked examples and a free quiz.” Link directly to /react-interview-questions on the final public domain. Validate the actual page before submitting.
- [ ] Hiring ya job offer ka impression mat do. Real employment ads ke liye campaign create karte waqt applicable employment category aur targeting rules verify karo. Never target using individual interview results, CV content or salary entries.
- [ ] Check the headline, creative, audience and landing page together. Show visitors and reviewers the same content. [Meta review process](https://www.facebook.com/business/ads/review-policy-guidelines), [Google Ads destinations](https://support.google.com/adspolicy/answer/6368661) and [misrepresentation](https://support.google.com/adspolicy/answer/6020955) apply independently of AdSense.
- [ ] Before spending, confirm audience, daily budget, stop date, conversion goals and privacy controls. A custom domain alone does not guarantee ad approval.

## Netlify deployment

- Production builds for interviewplanner.top use the public AdSense publisher ID in netlify.toml. The meta tag and ads.txt verify ownership only. The build checks that these documents have the expected loader and publisher tag. Preview and noindex pages must have neither. The CSP still blocks the loader. After approval, review consent, privacy disclosures, CSP and each placement before enabling ad delivery.
- Set DATABASE_URL through Netlify project settings for production only. Reserve existing ADMIN_EMAILS. Never include database URLs in the repository, client variables or logs. Keep untrusted deploys isolated from secrets.
- Preview builds omit the sitemap, include noindex, disable mail and external AI, and use temporary storage unless PREVIEW_DATABASE_URL points to a separate test database.
- Check /api/health, /api/stories, /student-hub, /sitemap.xml, /ads.txt and a guest mock before changing DNS. Retain Search Console TXT and any mail records. If needed restore the previous apex A record and www CNAME.

## Content studio and library on Netlify

- The disposable deploy preview has a local demo at `/admin?demo=studio`. The sample and simulated publication stay in session storage. No sign-in or publishing permissions are granted by this query parameter.
- For the real editor, authorise only an existing trusted account ID via the production-only `ADMIN_USER_IDS` setting, then sign in at `/admin`. This role also sees user and moderation screens. `ADMIN_EMAILS` only reserves signup addresses. Never expose these settings in client variables.
- The studio manages its own articles and interview questions. Bundled guides and tools are maintained in Git. An entry keeps a separate draft and published copy. Confirm Publish to put the latest draft at `/library/<slug>`. Saving later edits leaves the public copy untouched. Unpublish removes it from the public library and keeps the draft. Keep slugs stable. Concurrent saves require the latest revision.
- The first library request creates the additive `library_entries` table. Netlify routes serve HTML and a separate `/library/sitemap.xml` for published entries. Verify the sitemap and canonical links after a production deployment. Preview indexing stays disabled.
- Search reports accept English Queries.csv and Pages.csv exports from Search Console, one file at a time. Processing is local to the current view. No Google API credentials are needed.

## Student practice release

- Sign in as an existing administrator at `/admin` to check Student activity. Reports and CSV downloads cover the previous 7 or 28 complete UTC days. The daily counts represent browsers and events. Day 7 returns need at least a week of activity to be useful. Clearing storage, opting out, or changing devices affects these totals.
- `/live-contest` uses server time on Saturdays from 19:00 to 20:00 India time. The server creates `weekly_rounds` on first use. Each account has one entry per edition, capped at five minutes or closing time. Scores are private by default. A new entry replaces the previous week's record.
- After deployment check that the guest contest board loads, that signed-out comparison and admin routes reject access, and that the four company plans and two contest pages are present in the main sitemap. Verify an English and a Hinglish introduction in the browser after the JS loads.
- Check `/my-prep` while online and wait for confirmation that the revision pack was saved. With connectivity disabled, a covered navigation should open the anonymous revision document. The service worker does not store API responses, account pages, or mock interviews.
- `/practice-plus` is free. Checkout testing in the admin panel is disabled by default. Only use `RAZORPAY_TEST_KEY_ID` (starting with `rzp_test_`) and `RAZORPAY_TEST_KEY_SECRET` in an isolated server test environment. No live keys, student billing, plan activation or recurring debit is supported. Interest requests are not sales.

## Contact and support

- At `/admin#contact`, use Contact inbox to view private messages and mark them read, resolved or reopened. Reply by email opens the configured mail app. Replies are manual. On Netlify production only, enable form detection and configure an owner notification for the inbox-alert form. Check the registered form and test it from Public details. The server submits a fixed notice, timestamp and inbox link with no sender or message details. A notification failure does not undo a saved message. Confirm receipt separately in the owner mailbox.
- Set default public contact channels in the production function environment with `VITE_CONTACT_EMAIL` and `VITE_CONTACT_PHONE` (international format with a leading plus). Both are publicly displayed, so never supply a private value. Keep previews separate. Settings saved via Public details in the admin panel take precedence over environment defaults. Clear a field and save to remove a channel.
- First contact use creates the public settings row infrastructure and private support table. Messages expire 90 days after receipt and are removed on subsequent valid submissions or inbox operations. The weekly and billing tables are unaffected.
- Before release, test phone and email links with sample defaults, submit one sample query against a local temporary database, and confirm guests cannot open the inbox. Verify the public home page and library link to the square favicon after publishing.
