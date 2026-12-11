import { useState, useCallback, useRef, useMemo } from 'react';
import { PracticeFormData } from '../types';
import {
  validateFullName,
  validateCourse,
  validateDirection,
  validatePracticePeriod,
  validateBranch,
  validateUniversity,
  validateEducationLevel,
  validateStudyForm,
  validatePracticeType,
  validateProfession,
  validateRegion,
  validateDormitory,
  validateTravelBudget,
  validateTravelBudgetCustom,
  validatePhone,
  validateEmail,
} from '../bot/utils';

export type PracticeFormField = keyof PracticeFormData;
export type PracticeFormValue = string | number | boolean;

export interface UsePracticeFormProps {
  initial?: Partial<PracticeFormData>;
  onSubmit: (data: PracticeFormData) => void;
  /**
   * Значения опции «свободный ввод» для бюджета на проезд (по умолчанию «Другое»).
   * При выборе такого значения обязательным становится поле `travelBudgetCustom`.
   */
  customBudgetValues?: string[];
}

export interface UsePracticeFormReturn {
  values: PracticeFormData;
  errors: Partial<Record<PracticeFormField, string>>;
  touched: Partial<Record<PracticeFormField, boolean>>;
  isValid: boolean;
  setField: (field: PracticeFormField, value: PracticeFormValue) => void;
  handleBlur: (field: PracticeFormField) => void;
  handleSubmit: () => void;
  /** Пошаговая валидация (1–4). Возвращает true, если шаг пройден. */
  validateStep: (step: number) => boolean;
  reset: () => void;
}

export const TOTAL_STEPS = 4;

/**
 * Поля, относящиеся к каждому шагу квиза.
 * Используется для пошаговой валидации и подсветки touched.
 */
export const STEP_FIELDS: PracticeFormField[][] = [
  // Шаг 1. Личные данные
  ['isAdult', 'fullName', 'university', 'educationLevel', 'course', 'studyForm'],
  // Шаг 2. Образование и практика
  ['direction', 'practiceType', 'hasProfession', 'profession', 'startDate', 'endDate'],
  // Шаг 3. Условия и локация
  ['region', 'readyForRemoteVillage', 'dormitory', 'travelBudget', 'travelBudgetCustom', 'branchId'],
  // Шаг 4. Контакты
  ['phone', 'email'],
];

const defaultValues: PracticeFormData = {
  // Шаг 1
  isAdult: false,
  fullName: '',
  university: '',
  educationLevel: '',
  course: '',
  studyForm: '',
  // Шаг 2
  direction: '',
  practiceType: '',
  hasProfession: false,
  profession: '',
  startDate: '',
  endDate: '',
  // Шаг 3
  region: '',
  readyForRemoteVillage: false,
  dormitory: '',
  travelBudget: '',
  travelBudgetCustom: '',
  branchId: 0,
  // Шаг 4
  phone: '',
  email: '',
};

/**
 * Хук управления 4-шаговым квизом заявки на практику.
 * Обеспечивает валидацию полей, пошаговую валидацию и черновик в localStorage.
 */
export function usePracticeForm({
  initial = {},
  onSubmit,
  customBudgetValues = ['Другое'],
}: UsePracticeFormProps): UsePracticeFormReturn {
  const initialValues = useMemo(() => ({ ...defaultValues, ...initial }), [initial]);

  const [values, setValues] = useState<PracticeFormData>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<PracticeFormField, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<PracticeFormField, boolean>>>({});

  const fieldRefs = useRef<Partial<Record<PracticeFormField, HTMLElement | null>>>({});

  const validateField = useCallback(
    (field: PracticeFormField, value: PracticeFormValue, hasProfession: boolean): string | undefined => {
      switch (field) {
        case 'isAdult':
          // Совершеннолетний: допускаем и «Нет» (оформление практики возможно с 17 лет)
          return undefined;

        case 'fullName': {
          const result = validateFullName(String(value));
          return result.valid ? undefined : result.error;
        }

        case 'university': {
          const result = validateUniversity(String(value));
          return result.valid ? undefined : result.error;
        }

        case 'educationLevel': {
          const result = validateEducationLevel(String(value));
          return result.valid ? undefined : result.error;
        }

        case 'course': {
          const result = validateCourse(String(value));
          return result.valid ? undefined : result.error;
        }

        case 'studyForm': {
          const result = validateStudyForm(String(value));
          return result.valid ? undefined : result.error;
        }

        case 'direction': {
          const result = validateDirection(String(value));
          return result.valid ? undefined : result.error;
        }

        case 'practiceType': {
          const result = validatePracticeType(String(value));
          return result.valid ? undefined : result.error;
        }

        case 'profession': {
          // Требуется только если есть рабочая профессия
          if (!hasProfession) return undefined;
          const result = validateProfession(String(value));
          return result.valid ? undefined : result.error;
        }

        case 'region': {
          const result = validateRegion(String(value));
          return result.valid ? undefined : result.error;
        }

        case 'dormitory': {
          const result = validateDormitory(String(value));
          return result.valid ? undefined : result.error;
        }

        case 'travelBudget': {
          const result = validateTravelBudget(String(value));
          return result.valid ? undefined : result.error;
        }

        case 'travelBudgetCustom': {
          // Обязательность проверяется в collectErrors (только для варианта «Другое»);
          // здесь валидируем лишь заполненное значение.
          if (String(value).trim().length === 0) return undefined;
          const result = validateTravelBudgetCustom(String(value));
          return result.valid ? undefined : result.error;
        }

        case 'branchId': {
          const result = validateBranch(Number(value));
          return result.valid ? undefined : result.error;
        }

        case 'phone': {
          const result = validatePhone(String(value));
          return result.valid ? undefined : result.error;
        }

        case 'email': {
          const result = validateEmail(String(value));
          return result.valid ? undefined : result.error;
        }

        // Поля без индивидуальной валидации (hasProfession, readyForRemoteVillage)
        // либо проверяемые парой (startDate/endDate)
        default:
          return undefined;
      }
    },
    []
  );

  /** Собирает ошибки для переданного набора полей (с учётом пары дат). */
  const collectErrors = useCallback(
    (fields: PracticeFormField[]): Partial<Record<PracticeFormField, string>> => {
      const nextErrors: Partial<Record<PracticeFormField, string>> = {};

      for (const field of fields) {
        if (field === 'startDate' || field === 'endDate') continue;
        const error = validateField(field, values[field], values.hasProfession);
        if (error) nextErrors[field] = error;
      }

      if (fields.includes('startDate') || fields.includes('endDate')) {
        const periodResult = validatePracticePeriod(values.startDate, values.endDate);
        if (!periodResult.valid) {
          nextErrors.startDate = periodResult.error;
          nextErrors.endDate = periodResult.error;
        }
      }

      // Своя сумма бюджета обязательна, если выбран вариант «свободного ввода».
      if (fields.includes('travelBudget') || fields.includes('travelBudgetCustom')) {
        if (
          customBudgetValues.includes(values.travelBudget) &&
          values.travelBudgetCustom.trim().length === 0
        ) {
          nextErrors.travelBudgetCustom = 'Укажите сумму';
        }
      }

      return nextErrors;
    },
    [values, validateField, customBudgetValues]
  );

  const validateStep = useCallback(
    (step: number): boolean => {
      const fields = STEP_FIELDS[step - 1] ?? [];
      const stepErrors = collectErrors(fields);

      setTouched((prev) => {
        const next = { ...prev };
        fields.forEach((field) => {
          next[field] = true;
        });
        return next;
      });

      setErrors((prev) => {
        const next = { ...prev };
        // Очищаем ошибки полей шага, затем проставляем актуальные
        fields.forEach((field) => {
          delete next[field];
        });
        return { ...next, ...stepErrors };
      });

      return Object.keys(stepErrors).length === 0;
    },
    [collectErrors]
  );

  const setField = useCallback(
    (field: PracticeFormField, value: PracticeFormValue) => {
      setValues((prev) => {
        const next = { ...prev, [field]: value } as PracticeFormData;

        // Сброс условных полей
        if (field === 'hasProfession' && value === false) {
          next.profession = '';
        }

        // Смена бюджета на обычный вариант сбрасывает свою сумму
        if (field === 'travelBudget' && !customBudgetValues.includes(String(value))) {
          next.travelBudgetCustom = '';
        }

        return next;
      });

      // Сбрасываем ошибку изменённого поля (и связанной своей суммы)
      setErrors((prev) => {
        const next = { ...prev };
        let changed = false;
        if (field in next) {
          delete next[field];
          changed = true;
        }
        if (field === 'travelBudget' && 'travelBudgetCustom' in next) {
          delete next.travelBudgetCustom;
          changed = true;
        }
        return changed ? next : prev;
      });
    },
    [customBudgetValues]
  );

  const handleBlur = useCallback(
    (field: PracticeFormField) => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      const error = validateField(field, values[field], values.hasProfession);
      setErrors((prev) => {
        const next = { ...prev };
        if (error) {
          next[field] = error;
        } else {
          delete next[field];
        }
        return next;
      });
    },
    [values, validateField]
  );

  const handleSubmit = useCallback(() => {
    // Помечаем все поля как touched
    const allFields = Object.keys(defaultValues) as PracticeFormField[];
    setTouched(
      allFields.reduce<Partial<Record<PracticeFormField, boolean>>>((acc, field) => {
        acc[field] = true;
        return acc;
      }, {})
    );

    const nextErrors = collectErrors(allFields);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      // Фокус на первое невалидное поле
      const firstErrorField = Object.keys(nextErrors)[0] as PracticeFormField;
      const element =
        fieldRefs.current[firstErrorField] ??
        (document.getElementById(firstErrorField) as HTMLElement | null);
      element?.focus();
      return;
    }

    try {
      localStorage.setItem('practice_application_draft', JSON.stringify(values));
    } catch (error) {
      console.error('Ошибка сохранения черновика:', error);
    }

    onSubmit(values);
  }, [collectErrors, values, onSubmit]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  const isValid = Object.values(errors).every((error) => !error);

  return {
    values,
    errors,
    touched,
    isValid,
    setField,
    handleBlur,
    handleSubmit,
    validateStep,
    reset,
  };
}
