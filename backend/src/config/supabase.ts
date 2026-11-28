import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from './env.js';

let cachedClient: SupabaseClient | null = null;

export function getSupabaseAuthClient(): SupabaseClient {
  if (cachedClient) return cachedClient;
  const key = env.SUPABASE_SERVICE_ROLE_KEY ?? env.SUPABASE_ANON_KEY;
  if (!env.SUPABASE_URL || !key) {
    throw new Error(
      'Supabase client is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY (or SUPABASE_SERVICE_ROLE_KEY) in backend/.env.'
    );
  }
  cachedClient = createClient(env.SUPABASE_URL, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
  return cachedClient;
}
