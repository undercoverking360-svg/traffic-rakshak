import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

/**
 * Helper to fetch table data when Supabase is configured; returns null in Local Mode.
 */
export async function fetchRemoteTable(table, orderCol = 'created_at', ascending = false) {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .order(orderCol, { ascending });
    if (error) {
      console.warn(`[Supabase] Failed fetching ${table}:`, error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.warn(`[Supabase] Network error on ${table}:`, err);
    return null;
  }
}

export async function insertRemoteRow(table, payload) {
  if (!supabase) return { data: null, error: null };
  return supabase.from(table).insert(payload).select().single();
}

export async function deleteRemoteRow(table, id) {
  if (!supabase) return { error: null };
  return supabase.from(table).delete().eq('id', id);
}
