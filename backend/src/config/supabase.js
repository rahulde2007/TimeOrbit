import 'dotenv/config';
import { HttpError } from '../middleware/http-error.js';

const authOptions = {
  autoRefreshToken: false,
  detectSessionInUrl: false,
  persistSession: false,
};

let createClientPromise;
let supabaseAuthClientPromise;

function loadCreateClient() {
  if (!createClientPromise) {
    createClientPromise = import('@supabase/supabase-js')
      .then((supabase) => supabase.createClient);
  }

  return createClientPromise;
}

function getSupabaseConfig() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !publishableKey) {
    throw new HttpError(
      503,
      'Supabase-backed features are not configured.',
      'SUPABASE_NOT_CONFIGURED',
    );
  }

  let parsedSupabaseUrl;
  try {
    parsedSupabaseUrl = new URL(supabaseUrl);
  } catch {
    throw new HttpError(
      503,
      'Supabase-backed features are not configured correctly.',
      'SUPABASE_NOT_CONFIGURED',
    );
  }

  const isLocalSupabase =
    parsedSupabaseUrl.hostname === 'localhost' ||
    parsedSupabaseUrl.hostname === '127.0.0.1' ||
    parsedSupabaseUrl.hostname === '[::1]';

  if (parsedSupabaseUrl.protocol !== 'https:' && !isLocalSupabase) {
    throw new HttpError(
      503,
      'Supabase-backed features are not configured correctly.',
      'SUPABASE_NOT_CONFIGURED',
    );
  }

  return { supabaseUrl, publishableKey };
}

export function getSupabaseAuthClient() {
  if (!supabaseAuthClientPromise) {
    const { supabaseUrl, publishableKey } = getSupabaseConfig();
    supabaseAuthClientPromise = loadCreateClient().then((createClient) =>
      createClient(supabaseUrl, publishableKey, { auth: authOptions }),
    );
  }

  return supabaseAuthClientPromise;
}

export async function createUserSupabaseClient(accessToken) {
  const { supabaseUrl, publishableKey } = getSupabaseConfig();
  const createClient = await loadCreateClient();

  return createClient(supabaseUrl, publishableKey, {
    auth: authOptions,
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}
