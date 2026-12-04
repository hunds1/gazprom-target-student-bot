import { requireSupabase } from './supabase';
import type { ApplicationInput, ApplicationRow, ApplicationStatus } from './types';

/**
 * Генерация номера заявки.
 * Формат: ЗП-ГГММДД-XXXX, где XXXX — случайные символы.
 */
export function generateApplicationNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ЗП-${y}${m}${d}-${rand}`;
}

/**
 * Отправка заявки на практику (публичная вставка — доступна анонимному пользователю).
 * Номер заявки генерируется автоматически.
 */
export async function submitApplication(
  input: Omit<ApplicationInput, 'application_number'>
): Promise<ApplicationRow> {
  const payload = {
    ...input,
    application_number: generateApplicationNumber(),
    status: input.status ?? 'new',
  };
  const { data, error } = await requireSupabase()
    .from('practice_applications')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data as ApplicationRow;
}

/** Список заявок (только для авторизованного админа) */
export async function fetchApplications(): Promise<ApplicationRow[]> {
  const { data, error } = await requireSupabase()
    .from('practice_applications')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as ApplicationRow[];
}

/** Смена статуса заявки */
export async function updateApplicationStatus(
  id: number,
  status: ApplicationStatus
): Promise<ApplicationRow> {
  const { data, error } = await requireSupabase()
    .from('practice_applications')
    .update({ status })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as ApplicationRow;
}

/** Удаление заявки */
export async function deleteApplication(id: number): Promise<void> {
  const { error } = await requireSupabase().from('practice_applications').delete().eq('id', id);
  if (error) throw error;
}
