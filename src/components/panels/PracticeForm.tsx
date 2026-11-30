import { FC } from 'react';
import { Branch, PracticeFormData } from '../../types';
import { PracticeFormWizard, FormStep } from '../PracticeFormWizard';
import { validateFullName, validateCourse, validateDirection, validatePracticePeriod, validateBranch } from '../../bot/utils';
import { savePracticeDraft } from '../../bot/utils';
import './PracticeForm.css';

export interface PracticeFormProps {
  branches: Branch[];
  onSubmit: (data: PracticeFormData) => void;
  onCancel: () => void;
}

/**
 * Обёртка над PracticeFormWizard
 * Добавляет валидацию и сохранение в localStorage
 */
export const PracticeForm: FC<PracticeFormProps> = ({ branches, onSubmit, onCancel }) => {
  const formSteps: FormStep[] = [
    {
      id: 'fullName',
      title: 'Введите ФИО',
      placeholder: 'Иванов Иван Иванович',
      type: 'text',
    },
    {
      id: 'course',
      title: 'Укажите курс',
      placeholder: 'Выберите курс',
      type: 'select',
      options: ['1', '2', '3', '4', '5', '6', 'Магистратура'],
    },
    {
      id: 'direction',
      title: 'Укажите направление подготовки',
      placeholder: 'Например: Нефтегазовое дело',
      type: 'text',
    },
    {
      id: 'startDate',
      title: 'Дата начала практики',
      placeholder: 'ДД.ММ.ГГГГ',
      type: 'date',
    },
    {
      id: 'endDate',
      title: 'Дата окончания практики',
      placeholder: 'ДД.ММ.ГГГГ',
      type: 'date',
    },
    {
      id: 'branchId',
      title: 'Выберите филиал',
      placeholder: 'Выберите из списка',
      type: 'select',
      options: branches.map(b => `${b.id}. ${b.name} (${b.region})`),
    },
  ];

  const handleSubmit = (data: Record<string, string>) => {
    // Валидация
    const fullNameValidation = validateFullName(data.fullName);
    if (!fullNameValidation.valid) {
      alert(fullNameValidation.error);
      return;
    }

    const courseValidation = validateCourse(data.course);
    if (!courseValidation.valid) {
      alert(courseValidation.error);
      return;
    }

    const directionValidation = validateDirection(data.direction);
    if (!directionValidation.valid) {
      alert(directionValidation.error);
      return;
    }

    const periodValidation = validatePracticePeriod(data.startDate, data.endDate);
    if (!periodValidation.valid) {
      alert(periodValidation.error);
      return;
    }

    const branchId = parseInt(data.branchId);
    const branchValidation = validateBranch(branchId);
    if (!branchValidation.valid) {
      alert(branchValidation.error);
      return;
    }

    // Формирование данных
    const formData: PracticeFormData = {
      fullName: data.fullName,
      course: data.course,
      direction: data.direction,
      startDate: data.startDate,
      endDate: data.endDate,
      branchId: branchId,
    };

    // Сохранение в localStorage
    savePracticeDraft(formData);

    onSubmit(formData);
  };

  return (
    <div className="practice-form">
      <PracticeFormWizard
        steps={formSteps}
        onSubmit={handleSubmit}
        onCancel={onCancel}
      />
    </div>
  );
};
