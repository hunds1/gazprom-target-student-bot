import { requireSupabase } from './supabase';
import type { AdminRow } from './types';

/** Список администраторов (чтение доступно авторизованным) */
export async function fetchAdmins(): Promise<AdminRow[]> {
  const { data, error } = await requireSupabase()
    .from('admins')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as AdminRow[];
}

/** Добавление администратора по VK user id */
export async function addAdmin(vkUserId: number, name?: string): Promise<AdminRow> {
  const { data, error } = await requireSupabase()
    .from('admins')
    .upsert({ vk_user_id: vkUserId, name: name ?? null }, { onConflict: 'vk_user_id' })
    .select()
    .single();
  if (error) throw error;
  return data as AdminRow;
}

/** Удаление администратора */
export async function removeAdmin(vkUserId: number): Promise<void> {
  const { error } = await requireSupabase().from('admins').delete().eq('vk_user_id', vkUserId);
  if (error) throw error;
}
