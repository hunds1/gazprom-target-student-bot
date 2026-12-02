import { FC } from 'react';
import { Branch, PracticeFormData } from '../../types';
import { usePracticeForm } from '../../hooks/usePracticeForm';
import './PracticeForm.css';

export interface PracticeFormProps {
  branches: Branch[];
  initialBranchId?: number;
  onSubmit: (data: PracticeFormData) => void;
  onCancel: () => void;
  onHome?: () => void;
}

/**
 * Форма заявки на практику с использованием хука usePracticeForm
 * Обеспечивает валидацию, доступность и сохранение в localStorage
 */
export const PracticeForm: FC<PracticeFormProps> = ({
  branches,
  initialBranchId,
  onSubmit,
  onCancel,
  onHome,
}) => {
  const {
    values,
    errors,
    touched,
    isValid,
    setField,
    handleBlur,
    handleSubmit,
    reset,
  } = usePracticeForm({
    initial: initialBranchId ? { branchId: initialBranchId } : {},
    onSubmit,
  });

  const handleFieldChange = (field: keyof PracticeFormData, value: string | number) => {
    setField(field, value);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmit();
  };

  const handleCancel = () => {
    reset();
    onCancel();
  };

  const handleHome = () => {
    reset();
    onHome?.();
  };

  return (
    <form className="practice-form" onSubmit={handleFormSubmit}>
      <div className="form-field">
        <label htmlFor="fullName" className="form-label">
          ФИО
        </label>
        <input
          id="fullName"
          type="text"
          className={`form-input ${touched.fullName && errors.fullName ? 'form-input--error' : ''}`}
          placeholder="Иванов Иван Иванович"
          value={values.fullName}
          onChange={(e) => handleFieldChange('fullName', e.target.value)}
          onBlur={() => handleBlur('fullName')}
          aria-invalid={!!errors.fullName}
          aria-describedby={errors.fullName ? 'fullName-error' : undefined}
        />
        {touched.fullName && errors.fullName && (
          <span id="fullName-error" className="form-error" role="alert">
            {errors.fullName}
          </span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="course" className="form-label">
          Курс
        </label>
        <select
          id="course"
          className={`form-select ${touched.course && errors.course ? 'form-select--error' : ''}`}
          value={values.course}
          onChange={(e) => handleFieldChange('course', e.target.value)}
          onBlur={() => handleBlur('course')}
          aria-invalid={!!errors.course}
          aria-describedby={errors.course ? 'course-error' : undefined}
        >
          <option value="">Выберите курс</option>
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
          <option value="5">5</option>
          <option value="6">6</option>
          <option value="Магистратура_1">Магистратура 1 курс</option>
          <option value="Магистратура_2">Магистратура 2 курс</option>
        </select>
        {touched.course && errors.course && (
          <span id="course-error" className="form-error" role="alert">
            {errors.course}
          </span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="direction" className="form-label">
          Направление подготовки
        </label>
        <input
          id="direction"
          type="text"
          className={`form-input ${touched.direction && errors.direction ? 'form-input--error' : ''}`}
          placeholder="Например: Нефтегазовое дело"
          value={values.direction}
          onChange={(e) => handleFieldChange('direction', e.target.value)}
          onBlur={() => handleBlur('direction')}
          aria-invalid={!!errors.direction}
          aria-describedby={errors.direction ? 'direction-error' : undefined}
        />
        {touched.direction && errors.direction && (
          <span id="direction-error" className="form-error" role="alert">
            {errors.direction}
          </span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="startDate" className="form-label">
          Дата начала практики
        </label>
        <input
          id="startDate"
          type="date"
          className={`form-input ${touched.startDate && errors.startDate ? 'form-input--error' : ''}`}
          value={values.startDate}
          onChange={(e) => handleFieldChange('startDate', e.target.value)}
          onBlur={() => handleBlur('startDate')}
          aria-invalid={!!errors.startDate}
          aria-describedby={errors.startDate ? 'startDate-error' : undefined}
        />
        {touched.startDate && errors.startDate && (
          <span id="startDate-error" className="form-error" role="alert">
            {errors.startDate}
          </span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="endDate" className="form-label">
          Дата окончания практики
        </label>
        <input
          id="endDate"
          type="date"
          className={`form-input ${touched.endDate && errors.endDate ? 'form-input--error' : ''}`}
          value={values.endDate}
          onChange={(e) => handleFieldChange('endDate', e.target.value)}
          onBlur={() => handleBlur('endDate')}
          aria-invalid={!!errors.endDate}
          aria-describedby={errors.endDate ? 'endDate-error' : undefined}
        />
        {touched.endDate && errors.endDate && (
          <span id="endDate-error" className="form-error" role="alert">
            {errors.endDate}
          </span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="branchId" className="form-label">
          Филиал
        </label>
        <select
          id="branchId"
          className={`form-select ${touched.branchId && errors.branchId ? 'form-select--error' : ''}`}
          value={values.branchId || ''}
          onChange={(e) => handleFieldChange('branchId', parseInt(e.target.value) || 0)}
          onBlur={() => handleBlur('branchId')}
          aria-invalid={!!errors.branchId}
          aria-describedby={errors.branchId ? 'branchId-error' : undefined}
        >
          <option value="">Выберите филиал</option>
          {branches.map((branch) => (
            <option key={branch.id} value={branch.id}>
              {branch.name} ({branch.region})
            </option>
          ))}
        </select>
        {touched.branchId && errors.branchId && (
          <span id="branchId-error" className="form-error" role="alert">
            {errors.branchId}
          </span>
        )}
      </div>

      <div className="form-actions">
        <button type="button" className="form-button form-button--secondary" onClick={handleCancel}>
          Отмена
        </button>
        <button type="submit" className="form-button form-button--primary" disabled={!isValid}>
          Отправить заявку
        </button>
      </div>

      <button type="button" className="form-home-button" onClick={handleHome}>
        ← На главную
      </button>
    </form>
  );
};
