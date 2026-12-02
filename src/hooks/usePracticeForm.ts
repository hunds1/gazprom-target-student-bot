import { useState, useCallback, useRef, useMemo } from 'react';
import { PracticeFormData } from '../types';
import {
  validateFullName,
  validateCourse,
  validateDirection,
  validatePracticePeriod,
  validateBranch,
} from '../bot/utils';

export interface UsePracticeFormProps {
  initial?: Partial<PracticeFormData>;
  onSubmit: (data: PracticeFormData) => void;
}

export interface UsePracticeFormReturn {
  values: PracticeFormData;
  errors: Partial<Record<keyof PracticeFormData, string>>;
  touched: Partial<Record<keyof PracticeFormData, boolean>>;
  isValid: boolean;
  setField: (field: keyof PracticeFormData, value: string | number) => void;
  handleBlur: (field: keyof PracticeFormData) => void;
  handleSubmit: () => void;
  reset: () => void;
}

const defaultValues: PracticeFormData = {
  fullName: '',
  course: '',
  direction: '',
  startDate: '',
  endDate: '',
  branchId: 0,
};

/**
 * Хук для управления формой заявки на практику
 * Обеспечивает валидацию, управление состоянием и сохранение в localStorage
 */
export function usePracticeForm({ initial = {}, onSubmit }: UsePracticeFormProps): UsePracticeFormReturn {
  const initialValues = useMemo(() => ({ ...defaultValues, ...initial }), [initial]);

  const [values, setValues] = useState<PracticeFormData>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof PracticeFormData, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof PracticeFormData, boolean>>>({});

  const fieldRefs = useRef<Partial<Record<keyof PracticeFormData, HTMLInputElement | HTMLSelectElement>>>({});

  const validateField = useCallback((field: keyof PracticeFormData, value: string | number): string | undefined => {
    switch (field) {
      case 'fullName': {
        const fullNameResult = validateFullName(String(value));
        return fullNameResult.valid ? undefined : fullNameResult.error;
      }

      case 'course': {
        const courseResult = validateCourse(String(value));
        return courseResult.valid ? undefined : courseResult.error;
      }

      case 'direction': {
        const directionResult = validateDirection(String(value));
        return directionResult.valid ? undefined : directionResult.error;
      }

      case 'startDate':
      case 'endDate':
        // Валидация периода происходит при валидации обоих дат
        return undefined;

      case 'branchId': {
        const branchResult = validateBranch(Number(value));
        return branchResult.valid ? undefined : branchResult.error;
      }

      default:
        return undefined;
    }
  }, []);

  const validateAll = useCallback((): {
    valid: boolean;
    errors: Partial<Record<keyof PracticeFormData, string>>;
  } => {
    const newErrors: Partial<Record<keyof PracticeFormData, string>> = {};

    // Валидация ФИО
    const fullNameError = validateField('fullName', values.fullName);
    if (fullNameError) newErrors.fullName = fullNameError;

    // Валидация курса
    const courseError = validateField('course', values.course);
    if (courseError) newErrors.course = courseError;

    // Валидация направления
    const directionError = validateField('direction', values.direction);
    if (directionError) newErrors.direction = directionError;

    // Валидация периода
    const periodResult = validatePracticePeriod(values.startDate, values.endDate);
    if (!periodResult.valid) {
      newErrors.startDate = periodResult.error;
      newErrors.endDate = periodResult.error;
    }

    // Валидация филиала
    const branchError = validateField('branchId', values.branchId);
    if (branchError) newErrors.branchId = branchError;

    setErrors(newErrors);
    return { valid: Object.keys(newErrors).length === 0, errors: newErrors };
  }, [values, validateField]);

  const setField = useCallback((field: keyof PracticeFormData, value: string | number) => {
    setValues(prev => ({ ...prev, [field]: value }));
    // Сбрасываем ошибку при изменении значения
    setErrors(prev => ({ ...prev, [field]: undefined }));
  }, []);

  const handleBlur = useCallback((field: keyof PracticeFormData) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    const error = validateField(field, values[field]);
    setErrors(prev => ({ ...prev, [field]: error }));
  }, [values, validateField]);

  const handleSubmit = useCallback(() => {
    // Помечаем все поля как touched
    setTouched({
      fullName: true,
      course: true,
      direction: true,
      startDate: true,
      endDate: true,
      branchId: true,
    });

    const { valid, errors: nextErrors } = validateAll();

    if (!valid) {
      // Фокус на первое невалидное поле (по актуальным ошибкам)
      const firstErrorField = Object.keys(nextErrors)[0] as keyof PracticeFormData;
      const element =
        fieldRefs.current[firstErrorField] ??
        (document.getElementById(firstErrorField) as HTMLInputElement | HTMLSelectElement | null);
      element?.focus();
      return;
    }

    // Сохранение в localStorage
    try {
      localStorage.setItem('practice_application_draft', JSON.stringify(values));
    } catch (error) {
      console.error('Ошибка сохранения черновика:', error);
    }

    onSubmit(values);
  }, [validateAll, values, onSubmit]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  const isValid = Object.keys(errors).length === 0;

  return {
    values,
    errors,
    touched,
    isValid,
    setField,
    handleBlur,
    handleSubmit,
    reset,
  };
}
