import { useQuery } from '@tanstack/react-query';
import { isSupabaseConfigured } from '../api/supabase';
import { branchesApi, faqApi, documentsApi } from '../api';
import { rowToBranch, rowToFaq, rowToDocument } from '../api/mappers';
import type { Branch, Document, FaqItem } from '../types';
import branchesFallback from '../data/branches.json';
import faqFallback from '../data/faq.json';
import documentsFallback from '../data/documents.json';

const FALLBACK_BRANCHES = branchesFallback as unknown as Branch[];
const FALLBACK_FAQ = faqFallback as unknown as FaqItem[];
const FALLBACK_DOCUMENTS = documentsFallback as unknown as Document[];

export interface BranchesQueryResult {
  branches: Branch[];
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

export interface FaqQueryResult {
  faq: FaqItem[];
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

export interface DocumentsQueryResult {
  documents: Document[];
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

/**
 * Справочник филиалов.
 * Данные берутся из Supabase; если Supabase не сконфигурирован — тихий фолбэк на JSON.
 * При ошибке запроса к настроенному Supabase возвращается isError (UI покажет «Повторить»).
 */
export function useBranches(): BranchesQueryResult {
  const query = useQuery({
    queryKey: ['catalog', 'branches'],
    queryFn: async (): Promise<Branch[]> => {
      if (!isSupabaseConfigured) return FALLBACK_BRANCHES;
      const rows = await branchesApi.fetchBranches();
      return rows.map(rowToBranch);
    },
  });

  return {
    branches: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: () => {
      void query.refetch();
    },
  };
}

/** FAQ: Supabase + фолбэк на JSON. */
export function useFaq(): FaqQueryResult {
  const query = useQuery({
    queryKey: ['catalog', 'faq'],
    queryFn: async (): Promise<FaqItem[]> => {
      if (!isSupabaseConfigured) return FALLBACK_FAQ;
      const rows = await faqApi.fetchFaq();
      return rows.map(rowToFaq);
    },
  });

  return {
    faq: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: () => {
      void query.refetch();
    },
  };
}

/** Документы/чек-листы: Supabase + фолбэк на JSON. */
export function useDocuments(): DocumentsQueryResult {
  const query = useQuery({
    queryKey: ['catalog', 'documents'],
    queryFn: async (): Promise<Document[]> => {
      if (!isSupabaseConfigured) return FALLBACK_DOCUMENTS;
      const rows = await documentsApi.fetchDocuments();
      return rows.map(rowToDocument);
    },
  });

  return {
    documents: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: () => {
      void query.refetch();
    },
  };
}
