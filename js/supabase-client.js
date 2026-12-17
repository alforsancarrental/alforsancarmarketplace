import { APP_CONFIG } from './config.js';

let supabaseInstance = null;

export async function getSupabase() {
  if (!APP_CONFIG.supabaseUrl || !APP_CONFIG.supabaseAnonKey) {
    return null; // Demo mode until keys are added in js/config.js
  }
  if (supabaseInstance) return supabaseInstance;

  const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
  supabaseInstance = createClient(APP_CONFIG.supabaseUrl, APP_CONFIG.supabaseAnonKey);
  return supabaseInstance;
}

export function isSupabaseConfigured() {
  return Boolean(APP_CONFIG.supabaseUrl && APP_CONFIG.supabaseAnonKey);
}