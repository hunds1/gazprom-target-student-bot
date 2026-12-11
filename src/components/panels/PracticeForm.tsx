import { FC, useMemo, useState } from 'react';
import {
  Branch,
  PracticeFormData,
  SurveyOption,
  SurveyOptionsMap,
  DEFAULT_SURVEY_OPTIONS,
  COURSES,
} from '../../types';
import { usePracticeForm, TOTAL_STEPS, PracticeFormField } from '../../hooks/usePracticeForm';
import { isoToDisplayDate, displayDateToIso, maskDateInput } from '../../utils';
import './PracticeForm.css';

export interface PracticeFormProps {
  branches: Branch[];
  initialBranchId?: number;
  onSubmit: (data: PracticeFormData) => void;
  onCancel: () => void;
  onHome?: () => void;
  /**
   * Редактируемые администратором варианты ответа списковых вопросов.
   * Если не переданы — используются значения по умолчанию.
   */
  surveyOptions?: SurveyOptionsMap;
}

interface RadioOption {
  label: string;
  value: string | boolean;
}

const STEP_TITLES = ['Личные данные', 'Образование и практика', 'Условия и локация', 'Контакты'];

const YES_NO: RadioOption[] = [
  { label: 'Да', value: true },
  { label: 'Нет', value: false },
];

/**
 * 4-шаговый квиз (Wizard) заявки на практику.
 * Индикатор прогресса: «Шаг X из 4». Пошаговая валидация и черновик в localStorage.
 */
export const PracticeForm: FC<PracticeFormProps> = ({
  branches,
  initialBranchId,
  onSubmit,
  onCancel,
  onHome,
  surveyOptions = DEFAULT_SURVEY_OPTIONS,
}) => {
  /** Значения опций «свободный ввод» для бюджета (обычно «Другое»). */
  const customBudgetValues = useMemo(
    () => (surveyOptions.travelBudget ?? []).filter((o) => o.allowsCustom).map((o) => o.value),
    [surveyOptions]
  );

  const {
    values,
    errors,
    touched,
    setField,
    handleBlur,
    handleSubmit,
    validateStep,
    reset,
  } = usePracticeForm({
    initial: initialBranchId ? { branchId: initialBranchId } : {},
    onSubmit,
    customBudgetValues,
  });

  const [step, setStep] = useState(1);

  /** Показывать ли поле своей суммы (выбран вариант «Другое»). */
  const selectedBudgetAllowsCustom = Boolean(
    (surveyOptions.travelBudget ?? []).find(
      (option) => option.value === values.travelBudget
    )?.allowsCustom
  );

  // Отдельное состояние для текстового отображения дат в формате ДД.ММ.ГГГГ.
  // В values даты хранятся как ISO (ГГГГ-ММ-ДД) — формат отправки в БД.
  const [dateText, setDateText] = useState({
    startDate: isoToDisplayDate(values.startDate),
    endDate: isoToDisplayDate(values.endDate),
  });

  const handleDateChange = (field: 'startDate' | 'endDate', raw: string) => {
    const masked = maskDateInput(raw);
    setDateText((prev) => ({ ...prev, [field]: masked }));
    setField(field, displayDateToIso(masked));
  };

  const showError = (field: PracticeFormField) => Boolean(touched[field] && errors[field]);

  const inputClass = (field: PracticeFormField) =>
    `form-input ${showError(field) ? 'form-input--error' : ''}`;
  const selectClass = (field: PracticeFormField) =>
    `form-select ${showError(field) ? 'form-select--error' : ''}`;

  const renderError = (field: PracticeFormField) =>
    showError(field) ? (
      <span id={`${field}-error`} className="form-error" role="alert">
        {errors[field]}
      </span>
    ) : null;

  const renderRadioGroup = (field: PracticeFormField, options: RadioOption[]) => (
    <div className="radio-group" role="radiogroup" id={field}>
      {options.map((option) => {
        const selected = String(values[field]) === String(option.value);
        return (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={selected}
            className={`radio-option ${selected ? 'radio-option--selected' : ''}`}
            onClick={() => setField(field, option.value)}
            onBlur={() => handleBlur(field)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );

  const renderSelect = (
    field: PracticeFormField,
    placeholder: string,
    options: readonly string[]
  ) => (
    <select
      id={field}
      className={selectClass(field)}
      value={String(values[field] ?? '')}
      onChange={(e) => setField(field, e.target.value)}
      onBlur={() => handleBlur(field)}
      aria-invalid={showError(field)}
      aria-describedby={showError(field) ? `${field}-error` : undefined}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );

  /** Селект со списком редактируемых опций (label/value). */
  const renderOptionsSelect = (
    field: PracticeFormField,
    placeholder: string,
    options: SurveyOption[]
  ) => (
    <select
      id={field}
      className={selectClass(field)}
      value={String(values[field] ?? '')}
      onChange={(e) => setField(field, e.target.value)}
      onBlur={() => handleBlur(field)}
      aria-invalid={showError(field)}
      aria-describedby={showError(field) ? `${field}-error` : undefined}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );

  const goNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(s + 1, TOTAL_STEPS));
    }
  };

  const goBack = () => setStep((s) => Math.max(s - 1, 1));

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < TOTAL_STEPS) {
      goNext();
      return;
    }
    handleSubmit();
  };

  const handleCancel = () => {
    reset();
    setDateText({ startDate: '', endDate: '' });
    onCancel();
  };

  const handleHome = () => {
    reset();
    setDateText({ startDate: '', endDate: '' });
    onHome?.();
  };

  const progress = (step / TOTAL_STEPS) * 100;

  return (
    <form className="practice-form" onSubmit={handleFormSubmit}>
      <div className="wizard-header">
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="progress-text">
          Шаг {step} из {TOTAL_STEPS}
        </div>
        <h2 className="wizard-step-title">
          {step}. {STEP_TITLES[step - 1]}
        </h2>
      </div>

      <div className="wizard-body">
        {step === 1 && (
          <>
            <div className="form-field">
              <label className="form-label">Совершеннолетний?</label>
              {renderRadioGroup('isAdult', YES_NO)}
              {renderError('isAdult')}
            </div>

            <div className="form-field">
              <label htmlFor="fullName" className="form-label">
                ФИО
              </label>
              <input
                id="fullName"
                type="text"
                className={inputClass('fullName')}
                placeholder="Иванов Иван Иванович"
                value={values.fullName}
                onChange={(e) => setField('fullName', e.target.value)}
                onBlur={() => handleBlur('fullName')}
                aria-invalid={showError('fullName')}
                aria-describedby={showError('fullName') ? 'fullName-error' : undefined}
              />
              {renderError('fullName')}
            </div>

            <div className="form-field">
              <label htmlFor="university" className="form-label">
                Вуз/колледж
              </label>
              <input
                id="university"
                type="text"
                className={inputClass('university')}
                placeholder="Например: УрФУ"
                value={values.university}
                onChange={(e) => setField('university', e.target.value)}
                onBlur={() => handleBlur('university')}
                aria-invalid={showError('university')}
                aria-describedby={showError('university') ? 'university-error' : undefined}
              />
              {renderError('university')}
            </div>

            <div className="form-field">
              <label htmlFor="educationLevel" className="form-label">
                Уровень подготовки
              </label>
              {renderOptionsSelect(
                'educationLevel',
                'Выберите уровень',
                surveyOptions.educationLevel ?? DEFAULT_SURVEY_OPTIONS.educationLevel
              )}
              {renderError('educationLevel')}
            </div>

            <div className="form-field">
              <label htmlFor="course" className="form-label">
                Курс
              </label>
              {renderSelect('course', 'Выберите курс', COURSES)}
              {renderError('course')}
            </div>

            <div className="form-field">
              <label htmlFor="studyForm" className="form-label">
                Форма обучения
              </label>
              {renderOptionsSelect(
                'studyForm',
                'Выберите форму',
                surveyOptions.studyForm ?? DEFAULT_SURVEY_OPTIONS.studyForm
              )}
              {renderError('studyForm')}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="form-field">
              <label htmlFor="direction" className="form-label">
                Направление подготовки
              </label>
              <input
                id="direction"
                type="text"
                className={inputClass('direction')}
                placeholder="Например: Нефтегазовое дело"
                value={values.direction}
                onChange={(e) => setField('direction', e.target.value)}
                onBlur={() => handleBlur('direction')}
                aria-invalid={showError('direction')}
                aria-describedby={showError('direction') ? 'direction-error' : undefined}
              />
              {renderError('direction')}
            </div>

            <div className="form-field">
              <label htmlFor="practiceType" className="form-label">
                Вид практики
              </label>
              {renderOptionsSelect(
                'practiceType',
                'Выберите вид практики',
                surveyOptions.practiceType ?? DEFAULT_SURVEY_OPTIONS.practiceType
              )}
              {renderError('practiceType')}
            </div>

            <div className="form-field">
              <label className="form-label">Есть ли рабочая профессия?</label>
              {renderRadioGroup('hasProfession', YES_NO)}
              {renderError('hasProfession')}
            </div>

            {values.hasProfession && (
              <div className="form-field">
                <label htmlFor="profession" className="form-label">
                  Рабочая профессия
                </label>
                <input
                  id="profession"
                  type="text"
                  className={inputClass('profession')}
                  placeholder="Например: Слесарь по КИПиА"
                  value={values.profession}
                  onChange={(e) => setField('profession', e.target.value)}
                  onBlur={() => handleBlur('profession')}
                  aria-invalid={showError('profession')}
                  aria-describedby={showError('profession') ? 'profession-error' : undefined}
                />
                {renderError('profession')}
              </div>
            )}

            <div className="form-field">
              <label className="form-label">Период практики</label>
              <div className="form-row">
                <div className="form-row-item">
                  <label htmlFor="startDate" className="form-sublabel">
                    Дата начала
                  </label>
                  <input
                    id="startDate"
                    type="text"
                    inputMode="numeric"
                    className={inputClass('startDate')}
                    placeholder="ДД.ММ.ГГГГ"
                    maxLength={10}
                    value={dateText.startDate}
                    onChange={(e) => handleDateChange('startDate', e.target.value)}
                    onBlur={() => handleBlur('startDate')}
                    aria-invalid={showError('startDate')}
                  />
                </div>
                <div className="form-row-item">
                  <label htmlFor="endDate" className="form-sublabel">
                    Дата окончания
                  </label>
                  <input
                    id="endDate"
                    type="text"
                    inputMode="numeric"
                    className={inputClass('endDate')}
                    placeholder="ДД.ММ.ГГГГ"
                    maxLength={10}
                    value={dateText.endDate}
                    onChange={(e) => handleDateChange('endDate', e.target.value)}
                    onBlur={() => handleBlur('endDate')}
                    aria-invalid={showError('endDate')}
                  />
                </div>
              </div>
              {(showError('startDate') || showError('endDate')) && (
                <span className="form-error" role="alert">
                  {errors.startDate || errors.endDate}
                </span>
              )}
              <p className="form-hint">
                Если точных дат нет, укажите ориентировочные (первое и последнее число месяца)
              </p>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="form-field">
              <label htmlFor="region" className="form-label">
                Желаемый регион
              </label>
              {renderOptionsSelect(
                'region',
                'Выберите регион',
                surveyOptions.region ?? DEFAULT_SURVEY_OPTIONS.region
              )}
              {renderError('region')}
            </div>

            <div className="form-field">
              <label className="form-label">Готовность к трассовому посёлку?</label>
              {renderRadioGroup('readyForRemoteVillage', YES_NO)}
              {renderError('readyForRemoteVillage')}
            </div>

            <div className="form-field">
              <label htmlFor="dormitory" className="form-label">
                Проживание
              </label>
              {renderOptionsSelect(
                'dormitory',
                'Выберите вариант',
                surveyOptions.dormitory ?? DEFAULT_SURVEY_OPTIONS.dormitory
              )}
              {renderError('dormitory')}
            </div>

            <div className="form-field">
              <label htmlFor="travelBudget" className="form-label">
                Допустимый бюджет на проезд
              </label>
              {renderOptionsSelect(
                'travelBudget',
                'Выберите бюджет',
                surveyOptions.travelBudget ?? DEFAULT_SURVEY_OPTIONS.travelBudget
              )}
              {renderError('travelBudget')}
            </div>

            {selectedBudgetAllowsCustom && (
              <div className="form-field">
                <label htmlFor="travelBudgetCustom" className="form-label">
                  Укажите сумму (₽)
                </label>
                <input
                  id="travelBudgetCustom"
                  type="text"
                  inputMode="numeric"
                  className={inputClass('travelBudgetCustom')}
                  placeholder="Например: 15000"
                  value={values.travelBudgetCustom}
                  onChange={(e) => setField('travelBudgetCustom', e.target.value)}
                  onBlur={() => handleBlur('travelBudgetCustom')}
                  aria-invalid={showError('travelBudgetCustom')}
                  aria-describedby={
                    showError('travelBudgetCustom') ? 'travelBudgetCustom-error' : undefined
                  }
                />
                {renderError('travelBudgetCustom')}
              </div>
            )}

            <div className="form-field">
              <label htmlFor="branchId" className="form-label">
                Желаемый филиал
              </label>
              <select
                id="branchId"
                className={selectClass('branchId')}
                value={values.branchId || ''}
                onChange={(e) => setField('branchId', parseInt(e.target.value) || 0)}
                onBlur={() => handleBlur('branchId')}
                aria-invalid={showError('branchId')}
                aria-describedby={showError('branchId') ? 'branchId-error' : undefined}
              >
                <option value="">Выберите филиал</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name} ({branch.region})
                  </option>
                ))}
              </select>
              {renderError('branchId')}
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <div className="form-field">
              <label htmlFor="phone" className="form-label">
                Телефон
              </label>
              <input
                id="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                className={inputClass('phone')}
                placeholder="+7 (999) 123-45-67"
                value={values.phone}
                onChange={(e) => setField('phone', e.target.value)}
                onBlur={() => handleBlur('phone')}
                aria-invalid={showError('phone')}
                aria-describedby={showError('phone') ? 'phone-error' : undefined}
              />
              {renderError('phone')}
            </div>

            <div className="form-field">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                className={inputClass('email')}
                placeholder="ivanov@example.com"
                value={values.email}
                onChange={(e) => setField('email', e.target.value)}
                onBlur={() => handleBlur('email')}
                aria-invalid={showError('email')}
                aria-describedby={showError('email') ? 'email-error' : undefined}
              />
              {renderError('email')}
            </div>
          </>
        )}
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="form-button form-button--secondary"
          onClick={handleCancel}
        >
          Отмена
        </button>

        {step > 1 && (
          <button
            type="button"
            className="form-button form-button--secondary"
            onClick={goBack}
          >
            Назад
          </button>
        )}

        <button type="submit" className="form-button form-button--primary">
          {step < TOTAL_STEPS ? 'Далее' : 'Отправить заявку'}
        </button>
      </div>

      <button type="button" className="form-home-button" onClick={handleHome}>
        ← На главную
      </button>
    </form>
  );
};
