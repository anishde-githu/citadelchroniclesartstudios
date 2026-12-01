import { createClient } from '@supabase/supabase-js';

/**
 * Supabase client singleton.
 *   VITE_SUPABASE_URL      – project URL
 *   VITE_SUPABASE_ANON_KEY – public anon key (safe in the browser; RLS protects data)
 * If the variables are missing the app still runs (legacy behaviour) and
 * `supabase` is null — callers must check `isSupabaseConfigured`.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
export const supabase = isSupabaseConfigured ? createClient(supabaseUrl!, supabaseAnonKey!) : null;

export default supabase;
