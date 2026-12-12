# Doors Open: demo app

A clickable demo of Doors Open built with Expo (React Native). It runs on your phone with fake data: reports update the board, but nothing is saved or shared between phones yet (that's the Supabase step).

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

## Where things are

| File | Screen |
| --- | --- |
| `src/app/index.tsx` | Shows (home) |
| `src/app/add-show.tsx` | Add a show: ticket type, seating level, your entrance |
| `src/app/board.tsx` | Live board |
| `src/app/report.tsx` | Report sheet (one tap per update, pick which line) |
| `src/app/thanks.tsx` | Thanks screen |
| `src/app/passport.tsx` | Concert log (history + account) |
| `src/lib/show-state.tsx` | The fake data and what each report changes |
| `src/lib/theme.ts` | Colours, the app name and the passport name (rename here) |
