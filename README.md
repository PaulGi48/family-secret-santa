# Family Secret Santa 2026

A deployable Next.js + Supabase Secret Santa app with a festive family-facing page, private recipient reveals, administrator controls, surname-aware matching, and manual family groups.

## Features

- Administrator login with a signed, HTTP-only session cookie.
- Add and remove participants; each participant receives a private reveal token and PIN.
- Automatic surname matching:
  - exact surname matches;
  - compound and hyphenated surname components;
  - obvious one-character spelling variations for surnames of at least six letters.
- Optional administrator-defined family group. Participants with the same family-group label are also blocked from drawing one another, even if their surnames differ.
- Randomised one-to-one assignment with no self-draws.
- A complete matching is validated before the existing draw is replaced.
- Private reveal by personal token link or name + PIN. The public API returns only the caller's own recipient.
- Database constraints prevent duplicate recipients and self-assignments.

## Important matching behaviour

Surname extraction uses the final name token for names entered as `Given Middle Surname`. For `Surname, Given Middle` format, it uses the text before the comma. Hyphenated and compound surname components are compared. If a participant's name does not follow either format, use the optional **Family group** field to ensure they are grouped correctly.

Automatic surname detection is deliberately conservative: exact component overlap and close one-character spelling variants are blocked. The family-group field adds an administrator-defined block; it does not override an automatic surname restriction.

## 1. Create Supabase database

1. Create a project at https://supabase.com.
2. Open **SQL Editor**.
3. Run the full contents of `supabase/schema.sql`.
4. In Project Settings > API, copy the Project URL and **service_role** key. Keep the service-role key secret.

## 2. Configure environment

Copy `.env.example` to `.env.local` and fill in:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_PASSWORD` — use a strong unique password.
- `SESSION_SECRET` — at least 32 random characters.
- `NEXT_PUBLIC_SITE_URL` — local URL for development or deployed URL.

Example secret generation:

```bash
openssl rand -base64 32
```

## 3. Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Administrator dashboard: http://localhost:3000/admin.

## 4. Deploy to Vercel

1. Push this project to a private GitHub repository.
2. Import the repository into https://vercel.com.
3. Add all environment variables from `.env.local` in Vercel Project Settings > Environment Variables.
4. Deploy.
5. Set `NEXT_PUBLIC_SITE_URL` to the deployed URL and redeploy if necessary.

The deployed website URL is provided by Vercel after deployment. This project package does not itself create a Vercel account or deploy to an account.

## Organiser workflow

1. Visit `/admin` and sign in with `ADMIN_PASSWORD`.
2. Add each participant. Give each participant a PIN (4–12 characters).
3. For people who are family but have different surnames, enter the same **Family group** label, e.g. `Akinyemi family`.
4. Generate the draw. If a complete valid draw is impossible, the app explains that the roster or restrictions need review and does not save a partial draw.
5. Open **Show private access links** and copy each participant's individual link. Share each person's link and PIN privately.
6. Participants can use either their unique link or the name + PIN form on the home page.

## Security notes before going live

- Keep the Supabase service-role key private and only in server environment variables.
- Use a strong, unique administrator password and session secret.
- Share each participant's link/PIN privately. Anyone with a personal link can see that participant's recipient.
- The admin dashboard displays personal links, so restrict administrator access.
- This starter project has no email/SMS delivery integration; the organiser distributes links and PINs.
- Add rate limiting / CAPTCHA to the public PIN reveal endpoint before using it for a large public audience.
- Back up the database before running a new draw. A new draw intentionally replaces the previous assignments.
