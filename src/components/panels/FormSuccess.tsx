import { FC } from 'react';
import './FormSuccess.css';

export interface FormSuccessProps {
  email: string;
  applicationNumber: string;
  onBack: () => void;
}

/**
 * Панель успешной отправки заявки
 * Показывает инструкцию по отправке данных на email HR
 */
export const FormSuccess: FC<FormSuccessProps> = ({ email, applicationNumber, onBack }) => {
  return (
    <div className="form-success">
      <div className="form-success-content">
        <div className="success-icon">✅</div>
        <h1 className="success-title">
          {applicationNumber ? `Ваша заявка №${applicationNumber} принята!` : 'Ваша заявка принята!'}
        </h1>
        <p className="success-subtitle">Специалист HR свяжется с вами.</p>

        <div className="success-info">
          <div className="info-item">
            <span className="info-label">Номер заявки:</span>
            <span className="info-value">#{applicationNumber}</span>
          </div>
        </div>

        <div className="success-instructions">
          <h2 className="instructions-title">Что делать дальше:</h2>
          <ol className="instructions-list">
            <li>
              Ваша заявка сохранена в системе — дублировать её вручную не нужно
            </li>
            <li>
              Сохраните номер заявки: <strong>#{applicationNumber}</strong>
            </li>
            <li>
              При необходимости свяжитесь с HR: <strong>{email}</strong>
            </li>
            <li>
              Ожидайте ответа от HR-специалиста
            </li>
          </ol>
        </div>

        <div className="success-note">
          <p className="note-text">
            ✅ Заявка зарегистрирована на сервере. Номер заявки понадобится при обращении к HR.
          </p>
        </div>
      </div>

      <div className="form-success-footer">
        <button className="back-button" onClick={onBack}>
          Вернуться в меню
        </button>
      </div>
    </div>
  );
};
