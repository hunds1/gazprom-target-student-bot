import { requireSupabase } from './supabase';
import type { FaqInput, FaqRow, FaqUpdate } from './types';

/** Список FAQ (публичное чтение) */
export async function fetchFaq(): Promise<FaqRow[]> {
  const { data, error } = await requireSupabase()
    .from('faq')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as FaqRow[];
}

/** Создание вопроса FAQ */
export async function createFaq(input: FaqInput): Promise<FaqRow> {
  const { data, error } = await requireSupabase().from('faq').insert(input).select().single();
  if (error) throw error;
  return data as FaqRow;
}

/** Обновление вопроса FAQ */
export async function updateFaq(id: number, patch: FaqUpdate): Promise<FaqRow> {
  const { data, error } = await requireSupabase()
    .from('faq')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as FaqRow;
}

/** Удаление вопроса FAQ */
export async function deleteFaq(id: number): Promise<void> {
  const { error } = await requireSupabase().from('faq').delete().eq('id', id);
  if (error) throw error;
}
