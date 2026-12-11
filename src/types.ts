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
export const DORMITORY_OPTIONS = ['Готов к 2-3 местному', 'Только одноместное'] as const;
export const TRAVEL_BUDGETS = ['До 10 тыс', '10-20 тыс', '20-35 тыс'] as const;
export const COURSES = ['1', '2', '3', '4', '5'] as const;
