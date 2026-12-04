/**
 * Аутентификация администратора через Supabase Auth (email + пароль).
 *
 * Почему так: RLS-политики на запись справочников выданы роли `authenticated`
 * (см. supabase/schema.sql). Вход по email/паролю даёт эту роль и рабочий доступ
 * к CRUD. Интеграция с VK ID (обмен подписи на JWT с claim vk_user_id) — следующий
 * этап, описанный в плане.
 */
import type { Session, User } from '@supabase/supabase-js';
import { requireSupabase } from './supabase';

export async function signIn(email: string, password: string): Promise<Session> {
  const { data, error } = await requireSupabase().auth.signInWithPassword({ email, password });
  if (error) throw error;
  if (!data.session) throw new Error('Не удалось получить сессию');
  return data.session;
}

export async function signOut(): Promise<void> {
  const { error } = await requireSupabase().auth.signOut();
  if (error) throw error;
}

export async function getCurrentUser(): Promise<User | null> {
  const { data, error } = await requireSupabase().auth.getUser();
  if (error) return null;
  return data.user ?? null;
}

export async function getSession(): Promise<Session | null> {
  const { data } = await requireSupabase().auth.getSession();
  return data.session ?? null;
}

/** Подписка на изменение состояния авторизации. Возвращает функцию отписки. */
export function onAuthChange(callback: (session: Session | null) => void): () => void {
  const { data } = requireSupabase().auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => data.subscription.unsubscribe();
}
