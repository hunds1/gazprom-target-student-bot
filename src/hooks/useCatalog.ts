import { useQuery } from '@tanstack/react-query';
import { isSupabaseConfigured } from '../api/supabase';
import { branchesApi, faqApi, documentsApi, surveyOptionsApi } from '../api';
import { rowToBranch, rowToFaq, rowToDocument } from '../api/mappers';
import type { SurveyOptionRow } from '../api/types';
import {
  DEFAULT_SURVEY_OPTIONS,
  type Branch,
  type Document,
  type FaqItem,
  type SurveyOptionsMap,
} from '../types';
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

export interface SurveyOptionsQueryResult {
  options: SurveyOptionsMap;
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

/** Группировка строк survey_options по ключу вопроса. */
function groupSurveyOptions(rows: SurveyOptionRow[]): SurveyOptionsMap {
  const map: SurveyOptionsMap = {};
  for (const row of rows) {
    if (!map[row.question_key]) map[row.question_key] = [];
    map[row.question_key].push({
      label: row.label,
      value: row.value,
      allowsCustom: row.allows_custom,
    });
  }
  return map;
}

/**
 * Редактируемые опции списковых вопросов опроса.
 * Supabase + фолбэк на DEFAULT_SURVEY_OPTIONS. Недостающие вопросы
 * (если админ ещё не наполнил таблицу) берутся из значений по умолчанию.
 */
export function useSurveyOptions(): SurveyOptionsQueryResult {
  const query = useQuery({
    queryKey: ['catalog', 'survey-options'],
    queryFn: async (): Promise<SurveyOptionsMap> => {
      if (!isSupabaseConfigured) return DEFAULT_SURVEY_OPTIONS;
      const rows = await surveyOptionsApi.fetchSurveyOptions();
      return { ...DEFAULT_SURVEY_OPTIONS, ...groupSurveyOptions(rows) };
    },
  });

  return {
    options: query.data ?? DEFAULT_SURVEY_OPTIONS,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: () => {
      void query.refetch();
    },
  };
}
