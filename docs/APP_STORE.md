# Getting Trace into the App Store

What this repo now has, and what only the founder can do.

## Done in code

- App icon (`assets/icon.png`, 1024×1024, no transparency). A simple starter icon based on the welcome illustration; replace it with a designed one when you have it.
- `app.json`: version 1.0.0, build number, permission wording that matches what the app does (camera for barcodes, location only while in use).
- `eas.json` with `preview` (internal/TestFlight-style) and `production` profiles.
- In-app account deletion (Apple Guideline 5.1.1(v)) through the `delete-account` Edge Function.
- Privacy, data sources and scoring methodology pages in Profile.
- Health and safety statements now come from the NHS or GOV.UK, with links and a "not medical advice" notice.
- Water quality and photo scan are switched off in `config/features.ts` until their data is sourced and the photo function has limits.

## Founder steps (need your accounts or money)

1. **Apple Developer Program** membership (paid yearly) under the name you want shown on the App Store.
2. **Real backend, so the app isn't in demo mode.** Apple rejects placeholder content, and with no Supabase keys the app shows canned data and a fake sign-in.
   - Create the Supabase project, run every migration in `supabase/migrations/` in order.
   - Deploy the account deletion function: `supabase functions deploy delete-account`.
   - Run the Open Food Facts import from PR 1: `npm run import-off -- --full`.
   - Add `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` and `EXPO_PUBLIC_GOOGLE_AIR_QUALITY_KEY` as EAS environment variables for the `preview` and `production` environments (`eas env:create`). Without the Google key the Air card shows "Unavailable".
3. **Privacy policy:** finish `docs/privacy-policy.md`, host it publicly, then set `PRIVACY_POLICY_URL` and `SUPPORT_EMAIL` in `config/app.ts`.
4. **Build and test:** `npx eas-cli login`, then `npx eas-cli build --platform ios --profile production` and `npx eas-cli submit --platform ios` to send it to TestFlight. Test on your iPhone from TestFlight.
5. **App Store Connect listing:** name, subtitle, description, keywords, category (Food & Drink or Health & Fitness), age rating, screenshots (6.9" iPhone at least), support URL, privacy policy URL, and the App Privacy questionnaire (email, user content, and coarse/precise location, linked to the user, not used for tracking).
6. **Review notes:** give Apple a test account (email and password) so the reviewer can sign in.
7. **Licences:** a lawyer should confirm the Open Food Facts ODbL share-alike questions listed in PR 1 before launch.
