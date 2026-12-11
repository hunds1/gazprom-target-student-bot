/**
 * Типы строк БД Supabase (snake_case — как в supabase/schema.sql).
 * Используются в API-слое и админ-панели.
 */

export interface BranchRow {
  id: number;
  name: string;
  region: string;
  address: string;
  phone: string | null;
  email: string | null;
  hr_contact: string | null;
  description: string | null;
  specializations: string[];
  population: number | null;
  climate: string | null;
  transport: string | null;
  transport_cost: string | null;
  dormitory: string | null;
  dormitory_cost: string | null;
  canteen: string | null;
  salary_without_qualification: string | null;
  salary_with_qualification: string | null;
  coordinates: string | null;
  created_at: string;
  updated_at: string;
}

/** Поля филиала, доступные для создания/редактирования (без служебных) */
export type BranchInput = Omit<BranchRow, 'id' | 'created_at' | 'updated_at'>;
export type BranchUpdate = Partial<BranchInput>;

export interface FaqRow {
  id: number;
  question: string;
  answer: string;
  keywords: string[];
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type FaqInput = Omit<FaqRow, 'id' | 'created_at' | 'updated_at'>;
export type FaqUpdate = Partial<FaqInput>;

export interface DocumentForm {
  name: string;
  url: string | null;
}

export interface DocumentRow {
  id: number;
  title: string;
  items: string[];
  forms: DocumentForm[];
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type DocumentInput = Omit<DocumentRow, 'id' | 'created_at' | 'updated_at'>;
export type DocumentUpdate = Partial<DocumentInput>;

export type ApplicationStatus = 'new' | 'in_progress' | 'approved' | 'rejected';

export interface ApplicationRow {
  id: number;
  application_number: string;
  // Шаг 1. Личные данные
  is_adult: boolean;
  full_name: string;
  university: string | null;
  education_level: string | null;
  course: string;
  study_form: string | null;
  // Шаг 2. Образование и практика
  direction: string;
  practice_type: string | null;
  has_profession: boolean;
  profession: string | null;
  start_date: string | null;
  end_date: string | null;
  // Шаг 3. Условия и локация
  region: string | null;
  ready_for_remote_village: boolean;
  dormitory: string | null;
  travel_budget: string | null;
  travel_budget_custom: string | null;
  branch_id: number | null;
  // Шаг 4. Контакты
  phone: string | null;
  email: string | null;
  // Служебные
  vk_user_id: number | null;
  status: ApplicationStatus;
  created_at: string;
}

export type ApplicationInput = Omit<ApplicationRow, 'id' | 'created_at' | 'status'> & {
  status?: ApplicationStatus;
};

export interface AdminRow {
  vk_user_id: number;
  name: string | null;
  created_at: string;
}

/**
 * Строка таблицы `survey_options` — редактируемые варианты ответа
 * списковых вопросов опроса (общежитие, бюджет и т.п.).
 */
export interface SurveyOptionRow {
  id: number;
  /** Ключ вопроса — совпадает с полем формы (educationLevel, dormitory, ...). */
  question_key: string;
  label: string;
  value: string;
  sort_order: number;
  /** true — при выборе опции пользователь вводит своё значение. */
  allows_custom: boolean;
  created_at: string;
  updated_at: string;
}

export type SurveyOptionInput = Omit<SurveyOptionRow, 'id' | 'created_at' | 'updated_at'>;
export type SurveyOptionUpdate = Partial<SurveyOptionInput>;
