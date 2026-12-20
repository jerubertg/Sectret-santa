# Secret Santa
## Billing notice
Cloud Functions require Firebase **Blaze** (pay-as-you-go, card required). A 10-person app stays inside the free quota, but set a budget alert. Vercel Hobby and Firestore/Auth free tiers need no card. Secret Manager (used for secrets) is also part of Blaze.
## Setup
1. Create a Firebase project; enable **Firestore** and **Authentication → Email/Password**; upgrade to Blaze.
2. Pick an SMTP provider (e.g. Brevo, Resend SMTP, Gmail app password). `npm i -g firebase-tools && firebase login`
3. `firebase functions:secrets:set SMTP_URL` (e.g. `smtps://user:pass@smtp.host:465`) and `firebase functions:secrets:set OTP_PEPPER` (any long random string).
4. `cd functions && npm i && cd .. && firebase deploy --only functions,firestore:rules`
5. Copy `.env.example` to `.env` with your web-app config. `npm i && npm run dev`.
6. Put a licensed instrumental at `public/music.mp3`.
7. Register yourself via the site (you need a code, so first bootstrap: in Firebase console create the user manually, then run `node scripts/make-admin.js you@mail.com` with a service-account key). Log in, open Admin, create participants, issue codes.
8. Vercel: import repo, add the four VITE_ vars, deploy.
## Security model
Firestore rules deny all client access; every read/write goes through Cloud Functions. OTPs are HMAC-hashed, 5-min expiry, single-use, 5 attempts, 60s resend cooldown, 5 sends/hour. Draw runs in one transaction using a crypto-random single-cycle permutation (nobody gets themselves, everyone gets exactly one); it refuses to run twice.
