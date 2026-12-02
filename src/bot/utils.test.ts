import { describe, it, expect } from 'vitest';
import {
  validateFullName,
  validateCourse,
  validateDirection,
  validateDate,
  validatePracticePeriod,
  validateBranch,
} from './utils';

describe('validateFullName', () => {
  it('должен возвращать ошибку для пустого значения', () => {
    const result = validateFullName('');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Введите ФИО');
  });

  it('должен возвращать ошибку для одного слова', () => {
    const result = validateFullName('Иванов');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Введите как минимум фамилию и имя');
  });

  it('должен возвращать ошибку для более трёх слов', () => {
    const result = validateFullName('Иванов Иван Иванович Иванович');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Слишком много слов в ФИО');
  });

  it('должен проходить валидацию для корректного ФИО', () => {
    const result = validateFullName('Иванов Иван Иванович');
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });
});

describe('validateCourse', () => {
  it('должен возвращать ошибку для пустого значения', () => {
    const result = validateCourse('');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Укажите курс');
  });

  it('должен возвращать ошибку для некорректного курса', () => {
    const result = validateCourse('7');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Укажите курс от 1 до 6 или магистратуру');
  });

  it('должен проходить валидацию для курса 1-6', () => {
    const result = validateCourse('3');
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('должен проходить валидацию для магистратуры', () => {
    const result = validateCourse('магистратура');
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });
});

describe('validateDirection', () => {
  it('должен возвращать ошибку для пустого значения', () => {
    const result = validateDirection('');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Укажите направление подготовки');
  });

  it('должен возвращать ошибку для слишком короткого направления', () => {
    const result = validateDirection('аб');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Слишком короткое направление');
  });

  it('должен проходить валидацию для корректного направления', () => {
    const result = validateDirection('Нефтегазовое дело');
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });
});

describe('validateDate', () => {
  it('должен возвращать ошибку для пустого значения', () => {
    const result = validateDate('');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Укажите дату');
  });

  it('должен возвращать ошибку для некорректного формата', () => {
    const result = validateDate('01-01-2024');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Некорректный формат даты');
  });

  it('должен возвращать ошибку для некорректной даты', () => {
    const result = validateDate('32.01.2024');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Некорректный день');
  });

  it('должен проходить валидацию для корректной даты', () => {
    const result = validateDate('01.06.2024');
    expect(result.valid).toBe(true);
    expect(result.parsed).toBeInstanceOf(Date);
  });
});

describe('validatePracticePeriod', () => {
  it('должен возвращать ошибку если дата начала некорректна', () => {
    const result = validatePracticePeriod('', '01.07.2024');
    expect(result.valid).toBe(false);
  });

  it('должен возвращать ошибку если дата окончания некорректна', () => {
    const result = validatePracticePeriod('01.06.2024', '');
    expect(result.valid).toBe(false);
  });

  it('должен возвращать ошибку если дата окончания раньше даты начала', () => {
    const result = validatePracticePeriod('01.07.2024', '01.06.2024');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Дата окончания должна быть позже даты начала');
  });

  it('должен возвращать ошибку если период меньше 4 недель', () => {
    const result = validatePracticePeriod('01.06.2024', '15.06.2024');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Минимальная длительность практики - 4 недели');
  });

  it('должен проходить валидацию для корректного периода', () => {
    const result = validatePracticePeriod('01.06.2024', '01.07.2024');
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });
});

describe('validateBranch', () => {
  it('должен возвращать ошибку для отсутствующего ID', () => {
    const result = validateBranch(0);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Выберите филиал');
  });

  it('должен возвращать ошибку для несуществующего филиала', () => {
    const result = validateBranch(999);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Филиал не найден');
  });

  it('должен проходить валидацию для существующего филиала', () => {
    const result = validateBranch(1);
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });
});
