import { createClient } from '@supabase/supabase-js';

// Public values (see .env.example). Without them the site still works,
// with the notebook kept on the device only.
const url = import.meta.env.VITE_SUPABASE_URL;
const cle = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = url && cle
  ? createClient(url, cle, {
    auth: {
      // PKCE puts "?code=…" in the address, which does not clash with the
      // "#/page" routes of the site (the implicit flow uses the hash).
      flowType: 'pkce',
      detectSessionInUrl: true,
      persistSession: true,
    },
  })
  : null;
