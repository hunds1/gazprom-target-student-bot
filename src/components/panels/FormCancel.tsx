import { FC } from 'react';
import './FormCancel.css';

export interface FormCancelProps {
  onContinue: () => void;
  onCancel: () => void;
}

/**
 * Панель подтверждения отмены заявки
 * Показывается при нажатии «Отмена» в форме практики
 */
export const FormCancel: FC<FormCancelProps> = ({ onContinue, onCancel }) => {
  return (
    <div className="form-cancel">
      <div className="form-cancel-content">
        <div className="cancel-icon">✋</div>
        <h1 className="cancel-title">Отменить заявку?</h1>
        <p className="cancel-description">
          Введённые данные формы будут очищены. Вы сможете заполнить заявку заново
          в любой момент.
        </p>
      </div>

      <div className="form-cancel-footer">
        <button className="cancel-button cancel-button--secondary" onClick={onContinue}>
          Продолжить заполнение
        </button>
        <button className="cancel-button cancel-button--primary" onClick={onCancel}>
          Вернуться в меню
        </button>
      </div>
    </div>
  );
};
