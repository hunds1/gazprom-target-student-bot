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
        <h1 className="success-title">Заявка сформирована!</h1>
        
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
              Скопируйте данные вашей заявки (сохранены локально в приложении)
            </li>
            <li>
              Отправьте письмо на email HR: <strong>{email}</strong>
            </li>
            <li>
              В теме письма укажите номер заявки: <strong>#{applicationNumber}</strong>
            </li>
            <li>
              Ожидайте ответа от HR-специалиста
            </li>
          </ol>
        </div>

        <div className="success-note">
          <p className="note-text">
            ⚠️ Данные заявки сохранены только на вашем устройстве. 
            Обязательно отправьте их на email HR для официальной обработки.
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
