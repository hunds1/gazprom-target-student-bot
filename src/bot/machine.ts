/**
 * State machine для диалога бота
 * Чистая функция transition(state, action, context) → {nextState, messages[], context}
 */

import { BotState, BotAction, BotStateType, BotActionType, BotContext } from './states';

export interface TransitionResult {
  nextState: BotStateType;
  messages: string[];
  context: BotContext;
}

/**
 * Основная функция перехода между состояниями
 * @param state - текущее состояние
 * @param action - действие пользователя
 * @param context - текущий контекст диалога
 * @returns результат перехода
 */
export function transition(
  state: BotStateType,
  action: BotActionType,
  context: BotContext = {}
): TransitionResult {
  switch (state) {
    case BotState.MAIN_MENU:
      return handleMainMenu(action, context);

    case BotState.CONTACT_INFO:
      return handleContactInfo(action, context);

    case BotState.DOCS_LIST:
      return handleDocsList(action, context);

    case BotState.DOC_DETAIL:
      return handleDocDetail(action, context);

    case BotState.BRANCH_LIST:
      return handleBranchList(action, context);

    case BotState.BRANCH_CARD:
      return handleBranchCard(action, context);

    case BotState.BRANCH_MAP:
      return handleBranchMap(action, context);

    case BotState.BRANCH_SELECTOR:
      return handleBranchSelector(action, context);

    case BotState.BRANCH_FILTERED:
      return handleBranchFiltered(action, context);

    case BotState.PRACTICE_FORM:
      return handlePracticeForm(action, context);

    case BotState.FORM_SUCCESS:
      return handleFormSuccess(action, context);

    case BotState.FORM_CANCEL:
      return handleFormCancel(action, context);

    case BotState.FAQ_LIST:
      return handleFaqList(action, context);

    case BotState.FAQ_ANSWER:
      return handleFaqAnswer(action, context);

    case BotState.REMINDERS_STUB:
      return handleRemindersStub(action, context);

    case BotState.FALLBACK:
      return handleFallback(action, context);

    default:
      return {
        nextState: BotState.MAIN_MENU,
        messages: ['Вернулись в главное меню'],
        context,
      };
  }
}

/**
 * Обработчик главного меню
 */
function handleMainMenu(action: BotActionType, context: BotContext): TransitionResult {
  switch (action) {
    case BotAction.NAVIGATE_CONTACT:
      return {
        nextState: BotState.CONTACT_INFO,
        messages: ['Контакты HR-специалиста'],
        context,
      };

    case BotAction.NAVIGATE_DOCS:
      return {
        nextState: BotState.DOCS_LIST,
        messages: ['Список документов для практики'],
        context,
      };

    case BotAction.NAVIGATE_BRANCHES:
      return {
        nextState: BotState.BRANCH_LIST,
        messages: ['Список филиалов'],
        context,
      };

    case BotAction.NAVIGATE_PRACTICE:
      return {
        nextState: BotState.PRACTICE_FORM,
        messages: ['Форма заявки на практику'],
        context: {
          ...context,
          practiceForm: { step: 1, data: {} },
        },
      };

    case BotAction.NAVIGATE_FAQ:
      return {
        nextState: BotState.FAQ_LIST,
        messages: ['Частые вопросы'],
        context,
      };

    case BotAction.NAVIGATE_REMINDERS:
      return {
        nextState: BotState.REMINDERS_STUB,
        messages: ['Напоминания в разработке'],
        context,
      };

    default:
      return {
        nextState: BotState.MAIN_MENU,
        messages: ['Выберите действие из меню'],
        context,
      };
  }
}

/**
 * Обработчик контактов
 */
function handleContactInfo(action: BotActionType, context: BotContext): TransitionResult {
  switch (action) {
    case BotAction.NAVIGATE_MAIN_MENU:
      return {
        nextState: BotState.MAIN_MENU,
        messages: ['Главное меню'],
        context,
      };

    case BotAction.CALL_PHONE:
      return {
        nextState: BotState.CALL_PHONE,
        messages: ['Откройте телефонный звонок'],
        context,
      };

    case BotAction.OPEN_EMAIL:
      return {
        nextState: BotState.OPEN_EMAIL,
        messages: ['Откройте почтовый клиент'],
        context,
      };

    default:
      return {
        nextState: BotState.CONTACT_INFO,
        messages: ['Используйте кнопки навигации'],
        context,
      };
  }
}

/**
 * Обработчик списка документов
 */
function handleDocsList(action: BotActionType, context: BotContext): TransitionResult {
  switch (action) {
    case BotAction.NAVIGATE_MAIN_MENU:
      return {
        nextState: BotState.MAIN_MENU,
        messages: ['Главное меню'],
        context,
      };

    case BotAction.SELECT_DOC:
      return {
        nextState: BotState.DOC_DETAIL,
        messages: ['Детали документа'],
        context,
      };

    default:
      return {
        nextState: BotState.DOCS_LIST,
        messages: ['Выберите документ из списка'],
        context,
      };
  }
}

/**
 * Обработчик деталей документа
 */
function handleDocDetail(action: BotActionType, context: BotContext): TransitionResult {
  switch (action) {
    case BotAction.NAVIGATE_DOCS:
      return {
        nextState: BotState.DOCS_LIST,
        messages: ['Список документов'],
        context,
      };

    default:
      return {
        nextState: BotState.DOC_DETAIL,
        messages: ['Используйте кнопку "Назад"'],
        context,
      };
  }
}

/**
 * Обработчик списка филиалов
 */
function handleBranchList(action: BotActionType, context: BotContext): TransitionResult {
  switch (action) {
    case BotAction.NAVIGATE_MAIN_MENU:
      return {
        nextState: BotState.MAIN_MENU,
        messages: ['Главное меню'],
        context,
      };

    case BotAction.SELECT_BRANCH:
      return {
        nextState: BotState.BRANCH_CARD,
        messages: ['Карточка филиала'],
        context,
      };

    case BotAction.OPEN_MAP:
      return {
        nextState: BotState.BRANCH_MAP,
        messages: ['Карта филиалов'],
        context,
      };

    case BotAction.START_SELECTOR:
      return {
        nextState: BotState.BRANCH_SELECTOR,
        messages: ['Помощь в выборе филиала'],
        context: {
          ...context,
          branchSelector: {},
        },
      };

    default:
      return {
        nextState: BotState.BRANCH_LIST,
        messages: ['Выберите филиал или воспользуйтесь картой'],
        context,
      };
  }
}

/**
 * Обработчик карточки филиала
 */
function handleBranchCard(action: BotActionType, context: BotContext): TransitionResult {
  switch (action) {
    case BotAction.NAVIGATE_BRANCHES:
      return {
        nextState: BotState.BRANCH_LIST,
        messages: ['Список филиалов'],
        context: { ...context, selectedBranchId: undefined },
      };

    case BotAction.OPEN_MAP:
      return {
        nextState: BotState.BRANCH_MAP,
        messages: ['Карта филиалов'],
        context,
      };

    case BotAction.NAVIGATE_CONTACT:
      return {
        nextState: BotState.CONTACT_INFO,
        messages: ['Контакты HR-специалиста'],
        context,
      };

    case BotAction.NAVIGATE_PRACTICE:
      return {
        nextState: BotState.PRACTICE_FORM,
        messages: ['Форма заявки на практику'],
        context: {
          ...context,
          practiceForm: { step: 1, data: { branchId: context.selectedBranchId } },
        },
      };

    default:
      return {
        nextState: BotState.BRANCH_CARD,
        messages: ['Используйте кнопки навигации'],
        context,
      };
  }
}

/**
 * Обработчик карты филиалов
 */
function handleBranchMap(action: BotActionType, context: BotContext): TransitionResult {
  switch (action) {
    case BotAction.OPEN_LIST:
      return {
        nextState: BotState.BRANCH_LIST,
        messages: ['Список филиалов'],
        context,
      };

    case BotAction.SELECT_BRANCH:
      return {
        nextState: BotState.BRANCH_CARD,
        messages: ['Карточка филиала'],
        context,
      };

    default:
      return {
        nextState: BotState.BRANCH_MAP,
        messages: ['Выберите филиал на карте или вернитесь к списку'],
        context,
      };
  }
}

/**
 * Обработчик селектора филиалов
 */
function handleBranchSelector(action: BotActionType, context: BotContext): TransitionResult {
  switch (action) {
    case BotAction.NAVIGATE_BRANCHES:
      return {
        nextState: BotState.BRANCH_LIST,
        messages: ['Список филиалов'],
        context: { ...context, branchSelector: undefined },
      };

    case BotAction.ANSWER_SELECTOR: {
      // Если все вопросы отвечены - переход к отфильтрованному списку
      const selector = context.branchSelector || {};
      const answeredCount = Object.values(selector).filter((v) => v !== undefined).length;

      if (answeredCount >= 4) {
        return {
          nextState: BotState.BRANCH_FILTERED,
          messages: ['Подходящие филиалы'],
          context,
        };
      }

      return {
        nextState: BotState.BRANCH_SELECTOR,
        messages: ['Ответьте на следующий вопрос'],
        context,
      };
    }

    case BotAction.CANCEL_SELECTOR:
      return {
        nextState: BotState.BRANCH_LIST,
        messages: ['Список филиалов'],
        context: { ...context, branchSelector: undefined },
      };

    default:
      return {
        nextState: BotState.BRANCH_SELECTOR,
        messages: ['Ответьте на вопросы или отмените выбор'],
        context,
      };
  }
}

/**
 * Обработчик отфильтрованного списка филиалов
 */
function handleBranchFiltered(action: BotActionType, context: BotContext): TransitionResult {
  switch (action) {
    case BotAction.NAVIGATE_BRANCHES:
      return {
        nextState: BotState.BRANCH_LIST,
        messages: ['Список филиалов'],
        context: { ...context, branchSelector: undefined },
      };

    case BotAction.SELECT_BRANCH:
      return {
        nextState: BotState.BRANCH_CARD,
        messages: ['Карточка филиала'],
        context,
      };

    case BotAction.CANCEL_SELECTOR:
      return {
        nextState: BotState.BRANCH_SELECTOR,
        messages: ['Изменить фильтры'],
        context,
      };

    default:
      return {
        nextState: BotState.BRANCH_FILTERED,
        messages: ['Выберите филиал или измените фильтры'],
        context,
      };
  }
}

/**
 * Обработчик формы практики
 */
function handlePracticeForm(action: BotActionType, context: BotContext): TransitionResult {
  switch (action) {
    case BotAction.NAVIGATE_MAIN_MENU:
      return {
        nextState: BotState.MAIN_MENU,
        messages: ['Главное меню'],
        context: { ...context, practiceForm: undefined },
      };

    case BotAction.SUBMIT_FORM:
      return {
        nextState: BotState.FORM_SUCCESS,
        messages: ['Заявка успешно сформирована'],
        context,
      };

    case BotAction.CANCEL_FORM:
      return {
        nextState: BotState.FORM_CANCEL,
        messages: ['Подтверждение отмены заявки'],
        context,
      };

    case BotAction.CONTINUE_FORM:
      return {
        nextState: BotState.PRACTICE_FORM,
        messages: ['Продолжите заполнение формы'],
        context,
      };

    default:
      return {
        nextState: BotState.PRACTICE_FORM,
        messages: ['Заполните форму или отмените'],
        context,
      };
  }
}

/**
 * Обработчик успешной отправки формы
 */
function handleFormSuccess(action: BotActionType, context: BotContext): TransitionResult {
  switch (action) {
    case BotAction.NAVIGATE_MAIN_MENU:
      return {
        nextState: BotState.MAIN_MENU,
        messages: ['Главное меню'],
        context: { ...context, practiceForm: undefined },
      };

    default:
      return {
        nextState: BotState.FORM_SUCCESS,
        messages: ['Нажмите "ОК" для возврата в меню'],
        context,
      };
  }
}

/**
 * Обработчик отмены формы
 */
function handleFormCancel(action: BotActionType, context: BotContext): TransitionResult {
  switch (action) {
    case BotAction.NAVIGATE_MAIN_MENU:
      return {
        nextState: BotState.MAIN_MENU,
        messages: ['Главное меню'],
        context: { ...context, practiceForm: undefined },
      };

    case BotAction.CONTINUE_FORM:
      return {
        nextState: BotState.PRACTICE_FORM,
        messages: ['Продолжите заполнение формы'],
        context,
      };

    default:
      return {
        nextState: BotState.FORM_CANCEL,
        messages: ['Подтвердите отмену или продолжите'],
        context,
      };
  }
}

/**
 * Обработчик списка FAQ
 */
function handleFaqList(action: BotActionType, context: BotContext): TransitionResult {
  switch (action) {
    case BotAction.NAVIGATE_MAIN_MENU:
      return {
        nextState: BotState.MAIN_MENU,
        messages: ['Главное меню'],
        context,
      };

    case BotAction.SELECT_FAQ:
      return {
        nextState: BotState.FAQ_ANSWER,
        messages: ['Ответ на вопрос'],
        context,
      };

    case BotAction.SEARCH_FAQ:
      return {
        nextState: BotState.FAQ_LIST,
        messages: ['Результаты поиска'],
        context,
      };

    default:
      return {
        nextState: BotState.FAQ_LIST,
        messages: ['Выберите вопрос или воспользуйтесь поиском'],
        context,
      };
  }
}

/**
 * Обработчик ответа FAQ
 */
function handleFaqAnswer(action: BotActionType, context: BotContext): TransitionResult {
  switch (action) {
    case BotAction.NAVIGATE_FAQ:
      return {
        nextState: BotState.FAQ_LIST,
        messages: ['Частые вопросы'],
        context: { ...context, selectedFaqId: undefined },
      };

    default:
      return {
        nextState: BotState.FAQ_ANSWER,
        messages: ['Используйте кнопку "Назад"'],
        context,
      };
  }
}

/**
 * Обработчик заглушки напоминаний
 */
function handleRemindersStub(action: BotActionType, context: BotContext): TransitionResult {
  switch (action) {
    case BotAction.NAVIGATE_MAIN_MENU:
      return {
        nextState: BotState.MAIN_MENU,
        messages: ['Главное меню'],
        context,
      };

    default:
      return {
        nextState: BotState.REMINDERS_STUB,
        messages: ['Функция в разработке'],
        context,
      };
  }
}

/**
 * Обработчик fallback состояния
 */
function handleFallback(action: BotActionType, context: BotContext): TransitionResult {
  switch (action) {
    case BotAction.NAVIGATE_MAIN_MENU:
      return {
        nextState: BotState.MAIN_MENU,
        messages: ['Главное меню'],
        context,
      };

    case BotAction.NAVIGATE_CONTACT:
      return {
        nextState: BotState.CONTACT_INFO,
        messages: ['Контакты HR-специалиста'],
        context,
      };

    case BotAction.NAVIGATE_FAQ:
      return {
        nextState: BotState.FAQ_LIST,
        messages: ['Частые вопросы'],
        context,
      };

    case BotAction.NETWORK_ERROR:
      return {
        nextState: BotState.FALLBACK,
        messages: ['Проверьте подключение к интернету'],
        context,
      };

    case BotAction.SERVER_ERROR:
      return {
        nextState: BotState.FALLBACK,
        messages: ['Что-то пошло не так. Попробуйте позже'],
        context,
      };

    case BotAction.NO_DATA:
      return {
        nextState: BotState.FALLBACK,
        messages: ['Данные временно недоступны'],
        context,
      };

    default:
      return {
        nextState: BotState.MAIN_MENU,
        messages: ['Вернулись в главное меню'],
        context,
      };
  }
}
