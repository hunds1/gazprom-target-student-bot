import { FC } from 'react';
import './RemindersStub.css';

export interface RemindersStubProps {
  onBack: () => void;
}

/**
 * Панель-заглушка для функции напоминаний
 * Функция в разработке
 */
export const RemindersStub: FC<RemindersStubProps> = ({ onBack }) => {
  return (
    <div className="reminders-stub">
      <div className="reminders-stub-content">
        <div className="stub-icon">🔔</div>
        <h1 className="stub-title">Напоминания</h1>
        <p className="stub-description">
          Функция напоминаний находится в разработке.
        </p>
        <p className="stub-details">
          Скоро вы сможете настроить уведомления о сроках практики, дедлайнах по документам и других важных датах.
        </p>
        
        <div className="stub-features">
          <h2 className="features-title">Что будет доступно:</h2>
          <ul className="features-list">
            <li>Напоминания о начале и конце практики</li>
            <li>Уведомления о сроках подачи документов</li>
            <li>Напоминания о собеседованиях с HR</li>
            <li>Календарь событий</li>
          </ul>
        </div>
      </div>

      <div className="reminders-stub-footer">
        <button className="back-button" onClick={onBack}>
          Вернуться в меню
        </button>
      </div>
    </div>
  );
};
