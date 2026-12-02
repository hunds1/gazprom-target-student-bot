/**
 * Обработчики для каждого состояния
 * Определяют, что бот отвечает и какие кнопки показывает
 */

import { BotState, BotStateType, BotContext } from './states';
import faqData from '../data/faq.json';
import branchesData from '../data/branches.json';
import documentsData from '../data/documents.json';

export interface HandlerResult {
  panel: string;
  buttons: Button[];
  data?: any;
}

export interface Button {
  id: string;
  text: string;
  action: string;
  icon?: string;
}

/**
 * Главный обработчик - вызывает соответствующий обработчик для состояния
 */
export function handleState(state: BotStateType, context: BotContext): HandlerResult {
  switch (state) {
    case BotState.MAIN_MENU:
      return handleMainMenu(context);
    case BotState.CONTACT_INFO:
      return handleContactInfo(context);
    case BotState.DOCS_LIST:
      return handleDocsList(context);
    case BotState.DOC_DETAIL:
      return handleDocDetail(context);
    case BotState.BRANCH_LIST:
      return handleBranchList(context);
    case BotState.BRANCH_CARD:
      return handleBranchCard(context);
    case BotState.BRANCH_MAP:
      return handleBranchMap(context);
    case BotState.BRANCH_SELECTOR:
      return handleBranchSelector(context);
    case BotState.BRANCH_FILTERED:
      return handleBranchFiltered(context);
    case BotState.PRACTICE_FORM:
      return handlePracticeForm(context);
    case BotState.FORM_SUCCESS:
      return handleFormSuccess(context);
    case BotState.FORM_CANCEL:
      return handleFormCancel(context);
    case BotState.FAQ_LIST:
      return handleFaqList(context);
    case BotState.FAQ_ANSWER:
      return handleFaqAnswer(context);
    case BotState.REMINDERS_STUB:
      return handleRemindersStub(context);
    case BotState.FALLBACK:
      return handleFallback(context);
    default:
      return handleMainMenu(context);
  }
}

/**
 * Обработчик главного меню
 */
function handleMainMenu(_context: BotContext): HandlerResult {
  return {
    panel: 'MainMenu',
    buttons: [
      { id: 'contact', text: '📞 Контакты специалиста', action: 'NAVIGATE_CONTACT' },
      { id: 'docs', text: '📄 Требования и документы', action: 'NAVIGATE_DOCS' },
      { id: 'branches', text: '🏢 Филиалы', action: 'NAVIGATE_BRANCHES' },
      { id: 'practice', text: '✍️ Запись на практику', action: 'NAVIGATE_PRACTICE' },
      { id: 'faq', text: '❓ FAQ', action: 'NAVIGATE_FAQ' },
      { id: 'reminders', text: '🔔 Напоминания', action: 'NAVIGATE_REMINDERS' },
    ],
  };
}

/**
 * Обработчик контактов специалиста
 */
function handleContactInfo(_context: BotContext): HandlerResult {
  return {
    panel: 'ContactInfo',
    buttons: [
      { id: 'back', text: 'Назад', action: 'NAVIGATE_MAIN_MENU' },
      { id: 'call', text: 'Позвонить', action: 'CALL_PHONE' },
      { id: 'email', text: 'Email', action: 'OPEN_EMAIL' },
    ],
  };
}

/**
 * Обработчик списка документов
 */
function handleDocsList(_context: BotContext): HandlerResult {
  return {
    panel: 'DocsList',
    buttons: [
      { id: 'back', text: 'Назад', action: 'NAVIGATE_MAIN_MENU' },
      ...documentsData.map(doc => ({
        id: `doc-${doc.id}`,
        text: doc.title,
        action: 'SELECT_DOC',
      })),
    ],
    data: { documents: documentsData },
  };
}

/**
 * Обработчик деталей документа
 */
function handleDocDetail(context: BotContext): HandlerResult {
  const doc = documentsData.find(d => d.id === context.selectedDocId);
  
  if (!doc) {
    return {
      panel: 'DocsList',
      buttons: [{ id: 'back', text: 'Назад', action: 'NAVIGATE_DOCS' }],
    };
  }

  return {
    panel: 'DocDetail',
    buttons: [
      { id: 'back', text: 'Назад', action: 'NAVIGATE_DOCS' },
    ],
  };
}

/**
 * Обработчик списка филиалов
 */
function handleBranchList(_context: BotContext): HandlerResult {
  return {
    panel: 'BranchList',
    buttons: [
      { id: 'back', text: 'Назад', action: 'NAVIGATE_MAIN_MENU' },
      { id: 'map', text: '🗺️ Карта', action: 'OPEN_MAP' },
      { id: 'selector', text: '🔍 Помочь выбрать', action: 'START_SELECTOR' },
      ...branchesData.map(b => ({
        id: `branch-${b.id}`,
        text: b.name,
        action: 'SELECT_BRANCH',
      })),
    ],
    data: { branches: branchesData },
  };
}

/**
 * Обработчик карточки филиала
 */
function handleBranchCard(context: BotContext): HandlerResult {
  const branch = branchesData.find(b => b.id === context.selectedBranchId);
  
  if (!branch) {
    return {
      panel: 'BranchList',
      buttons: [{ id: 'back', text: 'Назад', action: 'NAVIGATE_BRANCHES' }],
    };
  }

  return {
    panel: 'BranchCard',
    buttons: [
      { id: 'back', text: 'Назад', action: 'NAVIGATE_BRANCHES' },
      { id: 'map', text: '🗺️ На карте', action: 'OPEN_MAP' },
      { id: 'practice', text: '✍️ Записаться', action: 'NAVIGATE_PRACTICE' },
    ],
    data: { branch },
  };
}

/**
 * Обработчик карты филиалов
 */
function handleBranchMap(_context: BotContext): HandlerResult {
  return {
    panel: 'BranchList',
    buttons: [
      { id: 'list', text: '📋 Список', action: 'OPEN_LIST' },
      ...branchesData.map(b => ({
        id: `branch-${b.id}`,
        text: b.name,
        action: 'SELECT_BRANCH',
      })),
    ],
    data: { branches: branchesData },
  };
}

/**
 * Обработчик селектора филиалов
 */
function handleBranchSelector(context: BotContext): HandlerResult {
  const selector = context.branchSelector || {};
  const step = Object.keys(selector).length + 1;

  const questions = [
    { id: 'region', text: 'Какой регион вам подходит?', options: ['Свердловская область', 'ХМАО-Югра', 'ЯНАО', 'Любой'] },
    { id: 'transport', text: 'Какой транспорт доступен?', options: ['Ж/Д', 'Авиа', 'Любой'] },
    { id: 'dormitory', text: 'Нужно ли общежитие?', options: ['Да', 'Нет', 'Неважно'] },
    { id: 'smallTown', text: 'Готовы ли к работе в посёлке до 3000 чел?', options: ['Да', 'Нет'] },
  ];

  const currentQuestion = questions[step - 1];

  if (!currentQuestion) {
    return {
      panel: 'BranchList',
      buttons: [{ id: 'back', text: 'Назад', action: 'NAVIGATE_BRANCHES' }],
    };
  }

  return {
    panel: 'BranchList',
    buttons: [
      { id: 'back', text: 'Отмена', action: 'CANCEL_SELECTOR' },
      ...currentQuestion.options.map(opt => ({
        id: `answer-${currentQuestion.id}-${opt}`,
        text: opt,
        action: 'ANSWER_SELECTOR',
      })),
    ],
    data: { step, question: currentQuestion },
  };
}

/**
 * Обработчик отфильтрованного списка филиалов
 */
function handleBranchFiltered(_context: BotContext): HandlerResult {
  // Фильтрация филиалов по критериям (упрощённая логика)
  const filtered = branchesData.filter(() => {
    // Здесь должна быть реальная логика фильтрации
    return true;
  });

  return {
    panel: 'BranchList',
    buttons: [
      { id: 'back', text: 'Назад', action: 'NAVIGATE_BRANCHES' },
      { id: 'change', text: '🔄 Изменить фильтры', action: 'CANCEL_SELECTOR' },
      ...filtered.map(b => ({
        id: `branch-${b.id}`,
        text: b.name,
        action: 'SELECT_BRANCH',
      })),
    ],
    data: { branches: filtered },
  };
}

/**
 * Обработчик формы практики
 */
function handlePracticeForm(context: BotContext): HandlerResult {
  const form = context.practiceForm || { step: 1, data: {} };
  const step = form.step;

  const steps = [
    { id: 'fullName', text: 'Введите ФИО', placeholder: 'Иванов Иван Иванович' },
    { id: 'course', text: 'Укажите курс', placeholder: '1-6 или магистратура' },
    { id: 'direction', text: 'Укажите направление подготовки', placeholder: 'Нефтегазовое дело' },
    { id: 'startDate', text: 'Дата начала практики', placeholder: 'ДД.ММ.ГГГГ' },
    { id: 'endDate', text: 'Дата окончания практики', placeholder: 'ДД.ММ.ГГГГ' },
    { id: 'branchId', text: 'Выберите филиал', placeholder: 'Из списка' },
  ];

  const currentStep = steps[step - 1];

  if (!currentStep) {
    return {
      panel: 'MainMenu',
      buttons: [{ id: 'back', text: 'Назад', action: 'NAVIGATE_MAIN_MENU' }],
    };
  }

  return {
    panel: 'PracticeForm',
    buttons: [
      { id: 'back', text: 'Назад', action: 'NAVIGATE_MAIN_MENU' },
      { id: 'cancel', text: 'Отмена', action: 'CANCEL_FORM' },
      { id: 'submit', text: step === steps.length ? 'Отправить' : 'Далее', action: step === steps.length ? 'SUBMIT_FORM' : 'CONTINUE_FORM' },
    ],
    data: { step, currentStep, totalSteps: steps.length },
  };
}

/**
 * Обработчик успешной отправки формы
 */
function handleFormSuccess(_context: BotContext): HandlerResult {
  return {
    panel: 'FormSuccess',
    buttons: [
      { id: 'ok', text: 'ОК', action: 'NAVIGATE_MAIN_MENU' },
    ],
  };
}

/**
 * Обработчик отмены формы
 */
function handleFormCancel(_context: BotContext): HandlerResult {
  return {
    panel: 'PracticeForm',
    buttons: [
      { id: 'back', text: 'Вернуться в меню', action: 'NAVIGATE_MAIN_MENU' },
      { id: 'continue', text: 'Продолжить', action: 'CONTINUE_FORM' },
    ],
  };
}

/**
 * Обработчик списка FAQ
 */
function handleFaqList(_context: BotContext): HandlerResult {
  return {
    panel: 'FAQ',
    buttons: [
      { id: 'back', text: 'Назад', action: 'NAVIGATE_MAIN_MENU' },
      { id: 'search', text: '🔍 Поиск', action: 'SEARCH_FAQ' },
      ...faqData.map(f => ({
        id: `faq-${f.id}`,
        text: f.question,
        action: 'SELECT_FAQ',
      })),
    ],
    data: { faq: faqData },
  };
}

/**
 * Обработчик ответа FAQ
 */
function handleFaqAnswer(context: BotContext): HandlerResult {
  const faq = faqData.find(f => f.id === context.selectedFaqId);
  
  if (!faq) {
    return {
      panel: 'FAQ',
      buttons: [{ id: 'back', text: 'Назад', action: 'NAVIGATE_FAQ' }],
    };
  }

  return {
    panel: 'FAQAnswer',
    buttons: [
      { id: 'back', text: 'Назад', action: 'NAVIGATE_FAQ' },
      { id: 'like', text: '👍 Полезно', action: 'NAVIGATE_FAQ' },
      { id: 'dislike', text: '👎 Не полезно', action: 'NAVIGATE_FAQ' },
    ],
  };
}

/**
 * Обработчик заглушки напоминаний
 */
function handleRemindersStub(_context: BotContext): HandlerResult {
  return {
    panel: 'RemindersStub',
    buttons: [
      { id: 'back', text: 'Назад', action: 'NAVIGATE_MAIN_MENU' },
    ],
  };
}

/**
 * Обработчик fallback состояния
 */
function handleFallback(_context: BotContext): HandlerResult {
  return {
    panel: 'MainMenu',
    buttons: [
      { id: 'menu', text: 'Главное меню', action: 'NAVIGATE_MAIN_MENU' },
      { id: 'contact', text: 'Связаться с HR', action: 'NAVIGATE_CONTACT' },
      { id: 'faq', text: 'FAQ', action: 'NAVIGATE_FAQ' },
    ],
  };
}
