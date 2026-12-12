# Doors Open: demo app

Doors Open is a live board for concert days: fans report doors, entrance lines and stage status in one tap, and everyone going to the show sees the same board. Built with Expo (React Native), so it runs on phones and as a web link.

- **Without Supabase keys** it runs on sample data, and reports stay on your phone (clickable demo).
- **With Supabase keys** reports are saved and show up live on every phone.

## Run it on your phone

1. Install **Node.js** (LTS) from nodejs.org, and the **Expo Go** app on your phone.
2. Open this folder in **VS Code**, then open the terminal (View → Terminal).
3. Run:
   ```
   npm install
   npx expo start
   ```
4. Scan the QR code with your phone's camera (iPhone) or the Expo Go app (Android). Your phone and computer need to be on the same Wi-Fi. If they can't connect, run `npx expo start --tunnel` instead.
5. Edit any file in `src/app/` and save: the app on your phone updates right away.

To see it in a browser instead: `npx expo start --web`.

## Make it live (Supabase)

1. Create a free project at supabase.com.
2. In Supabase, open **SQL Editor → New query**, paste all of `supabase/schema.sql`, and press **Run**. This makes the `reports` table and its rules.
3. Copy `.env.example` to a new file called `.env`, and fill in the project URL and the anon/publishable key from **Project Settings → API**.
4. Restart `npx expo start`. Open the app on two phones: a report on one appears on the other.

## Web link (GitHub Pages)

Every push to `main` builds the web version and publishes it to GitHub Pages (`.github/workflows/pages.yml`), at `https://melfyst.github.io/doors-open-demo/`. The build reads the Supabase URL and key from the repo's **Settings → Secrets and variables → Actions → Variables**, because `.env` stays on your computer.

`.env` is never uploaded to GitHub. The anon key is safe to ship in the app: the database rules only allow reading reports and adding new ones.

## Where things are

| File | Screen |
| --- | --- |
| `src/app/index.tsx` | Shows (home) |
| `src/app/add-show.tsx` | Add a show: ticket type, seating level, your entrance |
| `src/app/board.tsx` | Live board |
| `src/app/report.tsx` | Report sheet (one tap per update, pick which line) |
| `src/app/thanks.tsx` | Thanks screen |
| `src/app/passport.tsx` | Concert log (history + account) |
| `src/lib/show-state.tsx` | Sample data, and how reports become the board (local or live) |
| `src/lib/supabase.ts` | Connection to Supabase (reads the keys from `.env`) |
| `supabase/schema.sql` | Database table and rules, paste into Supabase |
| `src/lib/theme.ts` | Colours, the app name and the passport name (rename here) |
