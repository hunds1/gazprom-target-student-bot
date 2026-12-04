import { requireSupabase } from './supabase';
import type { DocumentInput, DocumentRow, DocumentUpdate } from './types';

/** Список документов (публичное чтение) */
export async function fetchDocuments(): Promise<DocumentRow[]> {
  const { data, error } = await requireSupabase()
    .from('documents')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as DocumentRow[];
}

/** Создание документа */
export async function createDocument(input: DocumentInput): Promise<DocumentRow> {
  const { data, error } = await requireSupabase()
    .from('documents')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as DocumentRow;
}

/** Обновление документа */
export async function updateDocument(id: number, patch: DocumentUpdate): Promise<DocumentRow> {
  const { data, error } = await requireSupabase()
    .from('documents')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as DocumentRow;
}

/** Удаление документа */
export async function deleteDocument(id: number): Promise<void> {
  const { error } = await requireSupabase().from('documents').delete().eq('id', id);
  if (error) throw error;
}
