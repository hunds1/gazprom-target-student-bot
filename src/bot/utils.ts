/**
 * Утилиты для бота
 */

import faqData from '../data/faq.json';
import branchesData from '../data/branches.json';

/**
 * Интерфейс FAQ элемента
 */
export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  keywords: string[];
}

/**
 * Интерфейс результата поиска
 */
export interface SearchResult {
  item: FaqItem;
  score: number;
}

/**
 * Поиск по FAQ по ключевым словам
 * @param query - поисковый запрос
 * @param limit - максимальное количество результатов (по умолчанию 3)
 * @returns массив найденных FAQ элементов или null
 */
export function searchFaq(query: string, limit: number = 3): SearchResult[] | null {
  if (!query || query.trim().length === 0) {
    return null;
  }

  const normalizedQuery = query.toLowerCase().trim();
  const results: SearchResult[] = [];

  for (const faq of faqData) {
    let score = 0;

    // Проверка ключевых слов
    for (const keyword of faq.keywords) {
      if (keyword.toLowerCase().includes(normalizedQuery)) {
        score += 2;
      }
    }

    // Проверка вопроса
    if (faq.question.toLowerCase().includes(normalizedQuery)) {
      score += 3;
    }

    // Проверка ответа
    if (faq.answer.toLowerCase().includes(normalizedQuery)) {
      score += 1;
    }

    if (score > 0) {
      results.push({ item: faq, score });
    }
  }

  // Сортировка по релевантности
  results.sort((a, b) => b.score - a.score);

  // Возврат top-N результатов
  return results.length > 0 ? results.slice(0, limit) : null;
}

/**
 * Сохранение черновика заявки в localStorage
 * @param data - данные формы практики
 */
export function savePracticeDraft(data: unknown): void {
  try {
    localStorage.setItem('practice_application_draft', JSON.stringify(data));
  } catch (error) {
    console.error('Ошибка сохранения черновика:', error);
  }
}

/**
 * Загрузка черновика заявки из localStorage
 * @returns данные черновика или null
 */
export function loadPracticeDraft(): unknown | null {
  try {
    const draft = localStorage.getItem('practice_application_draft');
    return draft ? JSON.parse(draft) : null;
  } catch (error) {
    console.error('Ошибка загрузки черновика:', error);
    return null;
  }
}

/**
 * Очистка черновика заявки из localStorage
 */
export function clearPracticeDraft(): void {
  try {
    localStorage.removeItem('practice_application_draft');
  } catch (error) {
    console.error('Ошибка очистки черновика:', error);
  }
}

/**
 * Валидация ФИО
 * @param fullName - строка с ФИО
 * @returns результат валидации
 */
export function validateFullName(fullName: string): { valid: boolean; error?: string } {
  if (!fullName || fullName.trim().length === 0) {
    return { valid: false, error: 'Введите ФИО' };
  }

  const trimmed = fullName.trim();

  // Только буквы (русские/латиница), пробелы и дефисы
  if (!/^[А-Яа-яЁёA-Za-z\s-]+$/.test(trimmed)) {
    return { valid: false, error: 'ФИО должно содержать только буквы, пробелы и дефисы' };
  }

  const parts = trimmed.split(/\s+/);
  if (parts.length < 2) {
    return { valid: false, error: 'Введите как минимум фамилию и имя' };
  }

  if (parts.length > 3) {
    return { valid: false, error: 'Слишком много слов в ФИО' };
  }

  if (parts.some((part) => part.replace(/-/g, '').length < 2)) {
    return { valid: false, error: 'Каждая часть ФИО должна содержать минимум 2 буквы' };
  }

  return { valid: true };
}

/**
 * Валидация курса
 * @param course - строка с курсом
 * @returns результат валидации
 */
export function validateCourse(course: string): { valid: boolean; error?: string } {
  if (!course || course.trim().length === 0) {
    return { valid: false, error: 'Укажите курс' };
  }

  const normalized = course.toLowerCase().trim();
  const validCourses = ['1', '2', '3', '4', '5', '6', 'магистратура', 'магистр'];
  const isMasterCourse = /^магистратура[\s_-]?[12]$/.test(normalized);

  if (!validCourses.includes(normalized) && !isMasterCourse) {
    return { valid: false, error: 'Укажите курс от 1 до 6 или магистратуру' };
  }

  return { valid: true };
}

/**
 * Валидация направления подготовки
 * @param direction - строка с направлением
 * @returns результат валидации
 */
export function validateDirection(direction: string): { valid: boolean; error?: string } {
  if (!direction || direction.trim().length === 0) {
    return { valid: false, error: 'Укажите направление подготовки' };
  }

  if (direction.trim().length < 3) {
    return { valid: false, error: 'Слишком короткое направление' };
  }

  return { valid: true };
}

/**
 * Валидация даты в формате ДД.ММ.ГГГГ
 * @param dateStr - строка с датой
 * @returns результат валидации
 */
export function validateDate(dateStr: string): { valid: boolean; error?: string; parsed?: Date } {
  if (!dateStr || dateStr.trim().length === 0) {
    return { valid: false, error: 'Укажите дату' };
  }

  const trimmed = dateStr.trim();
  let day: number;
  let month: number;
  let year: number;

  // Поддержка форматов ДД.ММ.ГГГГ и ГГГГ-ММ-ДД (input type="date")
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
  } else {
    const parts = trimmed.split('.');
    if (parts.length !== 3) {
      return { valid: false, error: 'Некорректный формат даты. Используйте ДД.ММ.ГГГГ' };
    }

    day = Number(parts[0]);
    month = Number(parts[1]);
    year = Number(parts[2]);
  }

  if (isNaN(day) || isNaN(month) || isNaN(year)) {
    return { valid: false, error: 'Некорректная дата' };
  }

  if (day < 1 || day > 31) {
    return { valid: false, error: 'Некорректный день' };
  }

  if (month < 1 || month > 12) {
    return { valid: false, error: 'Некорректный месяц' };
  }

  if (year < 2000 || year > 2100) {
    return { valid: false, error: 'Некорректный год' };
  }

  const date = new Date(year, month - 1, day);

  if (isNaN(date.getTime())) {
    return { valid: false, error: 'Некорректная дата' };
  }

  // Проверка, что дата существует (например, 31.02 не станет 2 марта)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return { valid: false, error: 'Такой даты не существует' };
  }

  return { valid: true, parsed: date };
}

/**
 * Валидация периода практики (дата начала < дата окончания)
 * @param startDate - строка с датой начала
 * @param endDate - строка с датой окончания
 * @returns результат валидации
 */
export function validatePracticePeriod(
  startDate: string,
  endDate: string
): { valid: boolean; error?: string } {
  const startResult = validateDate(startDate);
  if (!startResult.valid) {
    return startResult;
  }

  const endResult = validateDate(endDate);
  if (!endResult.valid) {
    return endResult;
  }

  if (startResult.parsed! >= endResult.parsed!) {
    return { valid: false, error: 'Дата окончания должна быть позже даты начала' };
  }

  const diffDays = Math.floor(
    (endResult.parsed!.getTime() - startResult.parsed!.getTime()) / (1000 * 60 * 60 * 24)
  );

  // Минимальная длительность — 2 недели
  if (diffDays < 14) {
    return { valid: false, error: 'Минимальная длительность практики — 2 недели' };
  }

  // Максимальная длительность — 1 месяц
  if (diffDays > 31) {
    return { valid: false, error: 'Максимальная длительность практики — 1 месяц' };
  }

  return { valid: true };
}

/**
 * Валидация филиала
 * @param branchId - ID филиала
 * @returns результат валидации
 */
export function validateBranch(branchId: number): { valid: boolean; error?: string } {
  if (!branchId) {
    return { valid: false, error: 'Выберите филиал' };
  }

  const branch = branchesData.find(b => b.id === branchId);
  if (!branch) {
    return { valid: false, error: 'Филиал не найден' };
  }

  return { valid: true };
}

/**
 * Валидация учебного заведения (вуз/колледж)
 * @param value - строка с названием учебного заведения
 */
export function validateUniversity(value: string): { valid: boolean; error?: string } {
  if (!value || value.trim().length === 0) {
    return { valid: false, error: 'Укажите вуз или колледж' };
  }

  if (value.trim().length < 3) {
    return { valid: false, error: 'Слишком короткое название учебного заведения' };
  }

  return { valid: true };
}

/**
 * Валидация уровня подготовки.
 * Варианты ответа редактирует администратор (таблица survey_options),
 * поэтому проверяем только обязательность заполнения.
 */
export function validateEducationLevel(value: string): { valid: boolean; error?: string } {
  if (!value || value.trim().length === 0) {
    return { valid: false, error: 'Выберите уровень подготовки' };
  }

  return { valid: true };
}

/**
 * Валидация формы обучения. Варианты ответа редактируются администратором.
 */
export function validateStudyForm(value: string): { valid: boolean; error?: string } {
  if (!value || value.trim().length === 0) {
    return { valid: false, error: 'Выберите форму обучения' };
  }

  return { valid: true };
}

/**
 * Валидация вида практики. Варианты ответа редактируются администратором.
 */
export function validatePracticeType(value: string): { valid: boolean; error?: string } {
  if (!value || value.trim().length === 0) {
    return { valid: false, error: 'Выберите вид практики' };
  }

  return { valid: true };
}

/**
 * Валидация рабочей профессии (когда «Есть рабочая профессия» = Да)
 * @param value - строка с названием профессии
 */
export function validateProfession(value: string): { valid: boolean; error?: string } {
  if (!value || value.trim().length === 0) {
    return { valid: false, error: 'Укажите рабочую профессию' };
  }

  if (value.trim().length < 3) {
    return { valid: false, error: 'Слишком короткое название профессии' };
  }

  return { valid: true };
}

/**
 * Валидация желаемого региона. Варианты ответа редактируются администратором.
 */
export function validateRegion(value: string): { valid: boolean; error?: string } {
  if (!value || value.trim().length === 0) {
    return { valid: false, error: 'Выберите регион' };
  }

  return { valid: true };
}

/**
 * Валидация варианта проживания (общежитие / своё жильё / съём).
 * Варианты ответа редактируются администратором.
 */
export function validateDormitory(value: string): { valid: boolean; error?: string } {
  if (!value || value.trim().length === 0) {
    return { valid: false, error: 'Выберите вариант проживания' };
  }

  return { valid: true };
}

/**
 * Валидация допустимого бюджета на проезд.
 * Варианты ответа редактируются администратором (в т.ч. «Другое»).
 */
export function validateTravelBudget(value: string): { valid: boolean; error?: string } {
  if (!value || value.trim().length === 0) {
    return { valid: false, error: 'Выберите бюджет на проезд' };
  }

  return { valid: true };
}

/**
 * Валидация своей суммы бюджета (когда выбран вариант «Другое»).
 * @param value - строка с суммой
 */
export function validateTravelBudgetCustom(value: string): { valid: boolean; error?: string } {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: 'Укажите сумму' };
  }

  const amount = Number(trimmed.replace(/\s/g, '').replace(',', '.'));
  if (!Number.isFinite(amount) || amount <= 0) {
    return { valid: false, error: 'Введите корректную сумму' };
  }

  return { valid: true };
}

/**
 * Валидация телефона
 * @param value - строка с телефоном
 */
export function validatePhone(value: string): { valid: boolean; error?: string } {
  if (!value || value.trim().length === 0) {
    return { valid: false, error: 'Укажите телефон' };
  }

  const digits = value.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 11) {
    return { valid: false, error: 'Введите корректный номер телефона' };
  }

  return { valid: true };
}

/**
 * Валидация email
 * @param value - строка с email
 */
export function validateEmail(value: string): { valid: boolean; error?: string } {
  if (!value || value.trim().length === 0) {
    return { valid: false, error: 'Укажите email' };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
    return { valid: false, error: 'Введите корректный email' };
  }

  return { valid: true };
}

/**
 * Получение контактов специалиста по ID филиала
 * @param branchId - ID филиала
 * @returns контакты или null
 */
export function getBranchContacts(branchId: number): { phone: string | null; email: string | null } | null {
  const branch = branchesData.find(b => b.id === branchId);
  
  if (!branch) {
    return null;
  }

  return {
    phone: branch.phone,
    email: branch.email,
  };
}

/**
 * Фильтрация филиалов по критериям
 * @param criteria - критерии фильтрации
 * @returns отфильтрованный список филиалов
 */
export function filterBranches(criteria: {
  region?: string;
  transport?: string;
  dormitory?: string;
  smallTown?: string;
}): typeof branchesData {
  return branchesData.filter(branch => {
    // Фильтрация по региону
    if (criteria.region && criteria.region !== 'Любой') {
      if (!branch.region.toLowerCase().includes(criteria.region.toLowerCase())) {
        return false;
      }
    }

    // Фильтрация по транспорту (упрощённая логика)
    if (criteria.transport && criteria.transport !== 'Любой') {
      const transport = branch.transport?.toLowerCase() || '';
      if (criteria.transport === 'Авиа' && !transport.includes('авиа')) {
        return false;
      }
      if (criteria.transport === 'Ж/Д' && !transport.includes('жд') && !transport.includes('железнодорож')) {
        return false;
      }
    }

    // Фильтрация по общежитию
    if (criteria.dormitory && criteria.dormitory !== 'Неважно') {
      if (criteria.dormitory === 'Да' && !branch.dormitory) {
        return false;
      }
      if (criteria.dormitory === 'Нет' && branch.dormitory) {
        return false;
      }
    }

    // Фильтрация по населённому пункту
    if (criteria.smallTown === 'Да') {
      if (branch.population && branch.population > 3000) {
        return false;
      }
    }
    if (criteria.smallTown === 'Нет') {
      if (branch.population && branch.population <= 3000) {
        return false;
      }
    }

    return true;
  });
}
