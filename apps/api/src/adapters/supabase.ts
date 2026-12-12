import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "api/env";

export const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY);

/** Fresh client with no persisted session — for calls like verifyOtp that store a session on the client. */
export const createIsolatedSupabaseClient = (): SupabaseClient => {
  return createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};
