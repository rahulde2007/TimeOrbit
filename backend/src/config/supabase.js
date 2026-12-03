import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !publishableKey) {
  throw new Error(
    'SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be configured in backend/.env.',
  );
}

let parsedSupabaseUrl;
try {
  parsedSupabaseUrl = new URL(supabaseUrl);
} catch {
  throw new Error('SUPABASE_URL must be a valid absolute URL.');
}

const isLocalSupabase =
  parsedSupabaseUrl.hostname === 'localhost' ||
  parsedSupabaseUrl.hostname === '127.0.0.1' ||
  parsedSupabaseUrl.hostname === '[::1]';

if (parsedSupabaseUrl.protocol !== 'https:' && !isLocalSupabase) {
  throw new Error('SUPABASE_URL must use HTTPS except for local development.');
}

const authOptions = {
  autoRefreshToken: false,
  detectSessionInUrl: false,
  persistSession: false,
};

export const supabaseAuthClient = createClient(
  supabaseUrl,
  publishableKey,
  { auth: authOptions },
);

export function createUserSupabaseClient(accessToken) {
  return createClient(supabaseUrl, publishableKey, {
    auth: authOptions,
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}
