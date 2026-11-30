import { FC, useState } from 'react';
import './PracticeFormWizard.css';

export interface FormStep {
  id: string;
  title: string;
  placeholder: string;
  type: 'text' | 'select' | 'date';
  options?: string[];
}

export interface PracticeFormWizardProps {
  steps: FormStep[];
  onSubmit: (data: Record<string, string>) => void;
  onCancel: () => void;
}

/**
 * Wizard для формы записи на практику с прогресс-баром
 */
export const PracticeFormWizard: FC<PracticeFormWizardProps> = ({
  steps,
  onSubmit,
  onCancel,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [inputValue, setInputValue] = useState('');

  const currentStepData = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;

  const handleNext = () => {
    if (!inputValue.trim()) {
      return;
    }

    const newFormData = {
      ...formData,
      [currentStepData.id]: inputValue.trim(),
    };

    if (currentStep < steps.length - 1) {
      setFormData(newFormData);
      setCurrentStep(currentStep + 1);
      setInputValue('');
    } else {
      onSubmit(newFormData);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setInputValue(formData[steps[currentStep - 1].id] || '');
    }
  };

  const handleCancel = () => {
    onCancel();
  };

  return (
    <div className="practice-form-wizard">
      <div className="wizard-header">
        <h2 className="wizard-title">Заявка на практику</h2>
        <div className="wizard-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="progress-text">
            Шаг {currentStep + 1} из {steps.length}
          </div>
        </div>
      </div>

      <div className="wizard-content">
        <div className="step-question">{currentStepData.title}</div>
        
        {currentStepData.type === 'select' ? (
          <div className="select-options">
            {currentStepData.options?.map((option) => (
              <button
                key={option}
                className={`select-option ${inputValue === option ? 'selected' : ''}`}
                onClick={() => setInputValue(option)}
              >
                {option}
              </button>
            ))}
          </div>
        ) : (
          <input
            type={currentStepData.type === 'date' ? 'date' : 'text'}
            className="wizard-input"
            placeholder={currentStepData.placeholder}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleNext();
              }
            }}
          />
        )}
      </div>

      <div className="wizard-footer">
        <button
          className="wizard-button wizard-button-secondary"
          onClick={handleCancel}
        >
          Отмена
        </button>
        
        {currentStep > 0 && (
          <button
            className="wizard-button wizard-button-secondary"
            onClick={handleBack}
          >
            Назад
          </button>
        )}
        
        <button
          className="wizard-button wizard-button-primary"
          onClick={handleNext}
          disabled={!inputValue.trim()}
        >
          {currentStep === steps.length - 1 ? 'Отправить' : 'Далее'}
        </button>
      </div>
    </div>
  );
};
