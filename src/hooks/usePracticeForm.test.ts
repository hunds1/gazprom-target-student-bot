import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePracticeForm } from './usePracticeForm';
import { PracticeFormData } from '../types';

const validData: PracticeFormData = {
  isAdult: true,
  fullName: 'Иванов Иван Иванович',
  university: 'УрФУ',
  educationLevel: 'Бакалавриат',
  course: '3',
  studyForm: 'Очная',
  direction: 'Нефтегазовое дело',
  practiceType: 'Производственная',
  hasProfession: false,
  profession: '',
  startDate: '2024-06-01',
  endDate: '2024-07-01',
  region: 'ХМАО',
  readyForRemoteVillage: true,
  dormitory: 'Готов к 2-3 местному',
  travelBudget: 'До 10 тыс',
  travelBudgetCustom: '',
  branchId: 1,
  phone: '+79991234567',
  email: 'ivanov@example.com',
};

describe('usePracticeForm', () => {
  it('submit с ошибками не вызывает onSubmit', () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => usePracticeForm({ onSubmit }));

    act(() => {
      result.current.handleSubmit();
    });

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submit с корректными данными вызывает onSubmit', () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => usePracticeForm({ onSubmit }));

    act(() => {
      Object.entries(validData).forEach(([field, value]) => {
        result.current.setField(field as keyof PracticeFormData, value);
      });
    });

    act(() => {
      result.current.handleSubmit();
    });

    expect(onSubmit).toHaveBeenCalledWith(validData);
  });

  it('ошибка показывается только после touched', () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => usePracticeForm({ onSubmit }));

    // До touched - ошибки нет
    expect(result.current.errors.fullName).toBeUndefined();

    // После blur - ошибка появляется
    act(() => {
      result.current.handleBlur('fullName');
    });

    expect(result.current.errors.fullName).toBeDefined();
  });

  it('validateStep(1) возвращает false на пустом шаге', () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => usePracticeForm({ onSubmit }));

    let ok = true;
    act(() => {
      ok = result.current.validateStep(1);
    });

    expect(ok).toBe(false);
  });

  it('validateStep(1) возвращает true при корректном первом шаге', () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => usePracticeForm({ onSubmit }));

    act(() => {
      result.current.setField('isAdult', true);
      result.current.setField('fullName', 'Иванов Иван Иванович');
      result.current.setField('university', 'УрФУ');
      result.current.setField('educationLevel', 'Бакалавриат');
      result.current.setField('course', '3');
      result.current.setField('studyForm', 'Очная');
    });

    let ok = false;
    act(() => {
      ok = result.current.validateStep(1);
    });

    expect(ok).toBe(true);
  });

  it('рабочая профессия обязательна только при hasProfession = true', () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => usePracticeForm({ onSubmit }));

    act(() => {
      result.current.setField('direction', 'Нефтегазовое дело');
      result.current.setField('practiceType', 'Производственная');
      result.current.setField('startDate', '2024-06-01');
      result.current.setField('endDate', '2024-07-01');
      result.current.setField('hasProfession', true);
    });

    let ok = true;
    act(() => {
      ok = result.current.validateStep(2);
    });
    expect(ok).toBe(false);

    act(() => {
      result.current.setField('profession', 'Слесарь по КИПиА');
    });

    act(() => {
      ok = result.current.validateStep(2);
    });
    expect(ok).toBe(true);
  });
});
