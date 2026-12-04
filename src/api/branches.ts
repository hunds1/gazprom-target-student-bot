import { requireSupabase } from './supabase';
import type { BranchInput, BranchRow, BranchUpdate } from './types';

/** Список всех филиалов (публичное чтение) */
export async function fetchBranches(): Promise<BranchRow[]> {
  const { data, error } = await requireSupabase()
    .from('branches')
    .select('*')
    .order('id', { ascending: true });
  if (error) throw error;
  return (data ?? []) as BranchRow[];
}

/** Один филиал по id */
export async function fetchBranch(id: number): Promise<BranchRow | null> {
  const { data, error } = await requireSupabase()
    .from('branches')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return (data as BranchRow) ?? null;
}

/** Создание филиала (только для авторизованного админа) */
export async function createBranch(input: BranchInput): Promise<BranchRow> {
  const { data, error } = await requireSupabase()
    .from('branches')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as BranchRow;
}

/** Обновление филиала */
export async function updateBranch(id: number, patch: BranchUpdate): Promise<BranchRow> {
  const { data, error } = await requireSupabase()
    .from('branches')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as BranchRow;
}

/** Удаление филиала */
export async function deleteBranch(id: number): Promise<void> {
  const { error } = await requireSupabase().from('branches').delete().eq('id', id);
  if (error) throw error;
}
