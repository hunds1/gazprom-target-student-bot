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

/** Результат публичной отправки заявки (без чтения строки из БД). */
export interface SubmitApplicationResult {
  application_number: string;
}

/**
 * Отправка заявки на практику (публичная вставка — доступна анонимному пользователю).
 * Номер заявки генерируется автоматически.
 *
 * ВАЖНО: здесь СОЗНАТЕЛЬНО нет `.select().single()` после `insert`.
 * Анонимная роль (`anon`) имеет на `practice_applications` только право INSERT
 * (см. supabase/schema.sql), без SELECT — иначе любой смог бы прочитать чужие
 * персональные данные. Между тем `.select()` превращает запрос в
 * `INSERT ... RETURNING *`, а для RETURNING в PostgreSQL нужен ещё и SELECT-грант.
 * Его отсутствие и вызывало ошибку
 * «permission denied for table practice_applications».
 * Поэтому номер заявки генерируем на клиенте и возвращаем его без чтения из БД.
 */
export async function submitApplication(
  input: Omit<ApplicationInput, 'application_number'>
): Promise<SubmitApplicationResult> {
  const application_number = generateApplicationNumber();
  const payload = {
    ...input,
    application_number,
    status: input.status ?? 'new',
  };

  const { error } = await requireSupabase().from('practice_applications').insert(payload);
  if (error) throw error;

  return { application_number };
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
