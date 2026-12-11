import { requireSupabase } from './supabase';
import type { SurveyOptionInput, SurveyOptionRow, SurveyOptionUpdate } from './types';

/**
 * Список вариантов ответа всех списковых вопросов опроса (публичное чтение).
 * Сортировка по вопросу и порядку отображения.
 */
export async function fetchSurveyOptions(): Promise<SurveyOptionRow[]> {
  const { data, error } = await requireSupabase()
    .from('survey_options')
    .select('*')
    .order('question_key', { ascending: true })
    .order('sort_order', { ascending: true })
    .order('id', { ascending: true });
  if (error) throw error;
  return (data ?? []) as SurveyOptionRow[];
}

/** Создание варианта ответа (только для авторизованного админа) */
export async function createSurveyOption(input: SurveyOptionInput): Promise<SurveyOptionRow> {
  const { data, error } = await requireSupabase()
    .from('survey_options')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as SurveyOptionRow;
}

/** Обновление варианта ответа */
export async function updateSurveyOption(
  id: number,
  patch: SurveyOptionUpdate
): Promise<SurveyOptionRow> {
  const { data, error } = await requireSupabase()
    .from('survey_options')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as SurveyOptionRow;
}

/** Удаление варианта ответа */
export async function deleteSurveyOption(id: number): Promise<void> {
  const { error } = await requireSupabase().from('survey_options').delete().eq('id', id);
  if (error) throw error;
}
