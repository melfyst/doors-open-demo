import { createClient } from '@supabase/supabase-js';

// The keys come from the .env file (see .env.example). They are public "anon" keys:
// safe to ship in the app, because the database rules (supabase/schema.sql) only allow
// reading reports and adding new ones.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// No keys → null, and the app runs on fake data only.
export const supabase =
  url && key && !url.includes('YOUR-PROJECT')
    ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    : null;

// Which concert the demo board shows. Real shows get their own ids later.
export const SHOW_ID = 'demo-show';
