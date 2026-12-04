/**
 * Клиент Supabase.
 *
 * Ключи берутся из переменных окружения Vite (публичные, безопасно класть в клиент):
 *   VITE_SUPABASE_URL
 *   VITE_SUPABASE_ANON_KEY
 *
 * Если ключи не заданы (например, локальный запуск без .env) — приложение не падает,
 * а работает в «офлайн-режиме»: isSupabaseConfigured === false, и вызовы API
 * возвращают пустые данные/ошибку конфигурации.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isSupabaseConfigured) {
  console.warn(
    '[supabase] Не заданы VITE_SUPABASE_URL и/или VITE_SUPABASE_ANON_KEY. ' +
      'Клиент Supabase отключён, данные берутся из локального фолбэка.'
  );
}

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

/**
 * Возвращает клиент Supabase или бросает понятную ошибку.
 * Используется в функциях API, которым клиент обязателен.
 */
export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase не настроен: задайте VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY в .env'
    );
  }
  return supabase;
}
