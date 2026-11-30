/**
 * Константы состояний state machine для диалога бота
 * Соответствуют документации в docs/01-structure.md
 */

export const BotState = {
  // Главное меню
  MAIN_MENU: 'MAIN_MENU',

  // Контакты специалиста
  CONTACT_INFO: 'CONTACT_INFO',
  CALL_PHONE: 'CALL_PHONE',
  OPEN_EMAIL: 'OPEN_EMAIL',

  // Документы
  DOCS_LIST: 'DOCS_LIST',
  DOC_DETAIL: 'DOC_DETAIL',

  // Филиалы
  BRANCH_LIST: 'BRANCH_LIST',
  BRANCH_CARD: 'BRANCH_CARD',
  BRANCH_MAP: 'BRANCH_MAP',
  BRANCH_SELECTOR: 'BRANCH_SELECTOR',
  BRANCH_FILTERED: 'BRANCH_FILTERED',

  // Запись на практику
  PRACTICE_FORM: 'PRACTICE_FORM',
  FORM_SUCCESS: 'FORM_SUCCESS',
  FORM_CANCEL: 'FORM_CANCEL',

  // FAQ
  FAQ_LIST: 'FAQ_LIST',
  FAQ_ANSWER: 'FAQ_ANSWER',

  // Напоминания
  REMINDERS_STUB: 'REMINDERS_STUB',

  // Fallback
  FALLBACK: 'FALLBACK',
} as const;

export type BotStateType = typeof BotState[keyof typeof BotState];

/**
 * Действия пользователя
 */
export const BotAction = {
  // Навигация
  NAVIGATE_MAIN_MENU: 'NAVIGATE_MAIN_MENU',
  NAVIGATE_CONTACT: 'NAVIGATE_CONTACT',
  NAVIGATE_DOCS: 'NAVIGATE_DOCS',
  NAVIGATE_BRANCHES: 'NAVIGATE_BRANCHES',
  NAVIGATE_PRACTICE: 'NAVIGATE_PRACTICE',
  NAVIGATE_FAQ: 'NAVIGATE_FAQ',
  NAVIGATE_REMINDERS: 'NAVIGATE_REMINDERS',

  // Действия в контактах
  CALL_PHONE: 'CALL_PHONE',
  OPEN_EMAIL: 'OPEN_EMAIL',

  // Действия в документах
  SELECT_DOC: 'SELECT_DOC',

  // Действия в филиалах
  SELECT_BRANCH: 'SELECT_BRANCH',
  OPEN_MAP: 'OPEN_MAP',
  OPEN_LIST: 'OPEN_LIST',
  START_SELECTOR: 'START_SELECTOR',
  ANSWER_SELECTOR: 'ANSWER_SELECTOR',
  CANCEL_SELECTOR: 'CANCEL_SELECTOR',

  // Действия в форме практики
  SUBMIT_FORM: 'SUBMIT_FORM',
  CANCEL_FORM: 'CANCEL_FORM',
  CONTINUE_FORM: 'CONTINUE_FORM',

  // Действия в FAQ
  SELECT_FAQ: 'SELECT_FAQ',
  SEARCH_FAQ: 'SEARCH_FAQ',

  // Fallback
  UNKNOWN_INPUT: 'UNKNOWN_INPUT',
  NETWORK_ERROR: 'NETWORK_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  NO_DATA: 'NO_DATA',
} as const;

export type BotActionType = typeof BotAction[keyof typeof BotAction];

/**
 * Контекст диалога - данные, которые накапливаются в процессе
 */
export interface BotContext {
  // Выбранный филиал
  selectedBranchId?: number;
  
  // Выбранный документ
  selectedDocId?: number;
  
  // Выбранный вопрос FAQ
  selectedFaqId?: number;
  
  // Данные формы практики
  practiceForm?: {
    step: number;
    data: {
      fullName?: string;
      course?: string;
      direction?: string;
      startDate?: string;
      endDate?: string;
      branchId?: number;
    };
  };
  
  // Данные селектора филиалов
  branchSelector?: {
    region?: string;
    transport?: string;
    dormitory?: string;
    smallTown?: string;
  };
  
  // Поиск FAQ
  searchQuery?: string;
}
