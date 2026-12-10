# Releases

**Incident, 2026-09-02.** `staging` was merged to `main` (153 commits) on the stated but incorrect basis that nothing would deploy; Cloudflare built and shipped it, and production served the unreleased redesign for about 15 hours before Kevin caught it, not any check here. There is no monitoring on this, so after ANY change to `main`, verify production from the outside immediately with step 3 below instead of assuming the deploy matched intent.

**Recovery that worked, in order:**

1. `ALLOW_MAIN_MERGE=1 git push --force-with-lease=main:<current> origin <prior-sha>:main` puts `main` back on its exact prior tip.
2. Cloudflare rebuilds from that push automatically; it restored the previous site in about 40 s, but only once someone knew to trigger it. No manual deploy was needed, and none was possible: `wrangler` was logged out (`Not logged in ... environment is non-interactive`). **Do not assume `wrangler deploy` is available as a recovery path.** Check `npx wrangler whoami` first, and ask Kevin to run `! npx wrangler login` if it is needed.
3. Verify production from the outside, never from the repo. The live HTML is the only proof:
   `curl -s https://kevinshibuya.com/ | grep -oE 'theme-color" content="[^"]*"'`
   The pre-redesign site is `#F6F9FC`; the dark redesign is `#0B0E14`. `loader-ks` and `portfolio · 2026` appear only in the redesign. **Since the release of 2026-11-15, `#0B0E14` is the CORRECT production state**: production serves the site this file describes, and `#F6F9FC` would mean it has been rolled back.

Nothing was lost in that incident because `staging` retained every commit. Keep it that way: **never roll back by deleting work from `staging` or `ai-staging`.**

**Release and rollback, 2026-11-13.** PR #48 merged `staging` into `main` on Kevin's go-ahead, and production served the redesign from 17:27 to 18:18 UTC. Kevin then judged it not ready to ship and had `main` put back on `62cd73c` with step 1 above; Cloudflare restored the old site in about 150 s. The freeze stands until Kevin says the revamp is finished.

**Release, 2026-11-15 (UTC).** PR #57 merged `staging` into `main` on Kevin's go-ahead of 2026-11-14, given for that release ("until this V4 final is merged into main and deployed into production"). Production has served version 4 since 02:21 UTC; `main` was at `62cd73c` before the merge, which is the tip to put back with step 1 above if he calls for a rollback. Kevin has not yet said whether the freeze on `main` ends with this release: until he does, the standing rule above holds for anything further.

**Second release, 2026-11-15 (UTC).** PR #61 merged `staging` into `main` on Kevin's go-ahead of the same day, given for that release ("until everything is properly merged into main and pushed to prod"): the mobile fixes, the content brought in step with the CV, and two new case studies (PR #59). Production has served it since 16:08 UTC, about 90 s after the merge; `main` was at `caf34d2` before it, which is the tip to put back with step 1 above if he calls for a rollback. The standing rule above still holds for anything further.

**Third release, 2026-11-15 (UTC).** PR #65 merged `staging` into `main` on Kevin's go-ahead of the same day, given for that release ("until everything I asked for is properly merged into main and published to production"): Consilia IA as the first case study, Barber app and Peleia Gre-Nal removed, the work index in its new order, and project names set as written (PR #63). Production has served it since 21:09 UTC, about 40 s after the merge; `main` was at `25e41dd` before it, which is the tip to put back with step 1 above if he calls for a rollback. The standing rule above still holds for anything further.
