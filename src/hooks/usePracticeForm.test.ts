import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePracticeForm } from './usePracticeForm';
import { PracticeFormData } from '../types';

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

    const validData: PracticeFormData = {
      fullName: 'Иванов Иван Иванович',
      course: '3',
      direction: 'Нефтегазовое дело',
      startDate: '01.06.2024',
      endDate: '01.07.2024',
      branchId: 1,
    };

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
});
