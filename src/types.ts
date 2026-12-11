/**
 * Общие типы данных для VK Mini App
 */

export interface Branch {
  id: number;
  name: string;
  region: string;
  address: string;
  phone: string | null;
  email: string | null;
  hrContact: string | null;
  description: string;
  specializations: string[];
  needsVerification: boolean;
  population: number | null;
  climate: string | null;
  transport: string | null;
  transportCost: string | null;
  dormitory: string | null;
  dormitoryCost: string | null;
  canteen: string | null;
  salaryWithoutQualification: string | null;
  salaryWithQualification: string | null;
  coordinates: string | null;
}

export interface Document {
  id: number;
  title: string;
  items: string[];
  forms: { name: string; url: string | null }[];
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  keywords: string[];
}

export interface Requirement {
  id: number;
  category: string;
  text: string;
}

/**
 * Данные заявки на практику (4-шаговый квиз).
 * Поля сгруппированы по шагам согласно официальному ТЗ заказчика.
 */
export interface PracticeFormData {
  // Шаг 1. Личные данные
  isAdult: boolean;
  fullName: string;
  university: string;
  educationLevel: string;
  course: string;
  studyForm: string;

  // Шаг 2. Образование и практика
  direction: string;
  practiceType: string;
  hasProfession: boolean;
  profession: string;
  startDate: string;
  endDate: string;

  // Шаг 3. Условия и локация
  region: string;
  readyForRemoteVillage: boolean;
  dormitory: string;
  travelBudget: string;
  /** Своя сумма бюджета, если выбран вариант «Другое». */
  travelBudgetCustom: string;
  branchId: number;

  // Шаг 4. Контакты
  phone: string;
  email: string;
}

/** Справочные значения для селектов квиза */
export const EDUCATION_LEVELS = ['Бакалавриат', 'Магистратура', 'Специалитет', 'СПО'] as const;
export const STUDY_FORMS = ['Очная', 'Заочная', 'Очно-заочная'] as const;
export const PRACTICE_TYPES = ['Учебная', 'Производственная', 'Преддипломная'] as const;
export const REGIONS = ['ЯНАО', 'ХМАО', 'Свердловская область'] as const;
export const DORMITORY_OPTIONS = [
  'Готов к 2-3 местному',
  'Только одноместное',
  'Свое жилье',
  'Снимаю жилье',
] as const;
export const TRAVEL_BUDGETS = ['До 10 тыс', '10-20 тыс', '20-35 тыс', 'Другое'] as const;
export const COURSES = ['1', '2', '3', '4', '5'] as const;

/**
 * Опция спискового вопроса опроса.
 * `allowsCustom` = true означает, что при выборе опции пользователь
 * вводит собственное значение (например, «Другое» + своя сумма бюджета).
 */
export interface SurveyOption {
  label: string;
  value: string;
  allowsCustom?: boolean;
}

/** Опции опроса, сгруппированные по ключу вопроса. */
export type SurveyOptionsMap = Record<string, SurveyOption[]>;

/** Описание редактируемого спискового вопроса (используется в админке). */
export interface SurveyQuestionDef {
  /** Ключ вопроса — совпадает с полем формы и колонкой `question_key` в БД. */
  key: string;
  /** Человекочитаемый заголовок для админ-панели. */
  title: string;
}

/**
 * Списковые вопросы опроса, варианты ответа которых администратор
 * может редактировать (добавлять/удалять/менять порядок).
 */
export const SURVEY_QUESTIONS: SurveyQuestionDef[] = [
  { key: 'educationLevel', title: 'Уровень подготовки' },
  { key: 'studyForm', title: 'Форма обучения' },
  { key: 'practiceType', title: 'Вид практики' },
  { key: 'region', title: 'Желаемый регион' },
  { key: 'dormitory', title: 'Общежитие' },
  { key: 'travelBudget', title: 'Допустимый бюджет на проезд' },
];

/**
 * Значения по умолчанию (фолбэк). Используются, когда Supabase не настроен
 * или в таблице `survey_options` ещё нет данных.
 */
export const DEFAULT_SURVEY_OPTIONS: SurveyOptionsMap = {
  educationLevel: EDUCATION_LEVELS.map((value) => ({ label: value, value })),
  studyForm: STUDY_FORMS.map((value) => ({ label: value, value })),
  practiceType: PRACTICE_TYPES.map((value) => ({ label: value, value })),
  region: REGIONS.map((value) => ({ label: value, value })),
  dormitory: [
    { label: 'Готов к 2-3 местному', value: 'Готов к 2-3 местному' },
    { label: 'Только одноместное', value: 'Только одноместное' },
    { label: 'Свое жилье', value: 'Свое жилье' },
    { label: 'Снимаю жилье', value: 'Снимаю жилье' },
  ],
  travelBudget: [
    { label: 'До 10 тыс', value: 'До 10 тыс' },
    { label: '10-20 тыс', value: '10-20 тыс' },
    { label: '20-35 тыс', value: '20-35 тыс' },
    { label: 'Другое', value: 'Другое', allowsCustom: true },
  ],
};
