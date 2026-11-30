import { FC } from 'react';
import './QuickReplies.css';

export interface QuickReplyButton {
  id: string;
  text: string;
  action: string;
  icon?: string;
  isPriority?: boolean;
}

export interface QuickRepliesProps {
  buttons: QuickReplyButton[];
  onButtonClick: (action: string) => void;
}

/**
 * Компонент быстрых ответов
 * Горизонтальный ряд кнопок, wrap на мобильных
 */
export const QuickReplies: FC<QuickRepliesProps> = ({ buttons, onButtonClick }) => {
  return (
    <div className="quick-replies">
      {buttons.map((button) => (
        <button
          key={button.id}
          className={`quick-reply-button ${button.isPriority ? 'priority' : ''}`}
          onClick={() => onButtonClick(button.action)}
        >
          {button.icon && <span className="button-icon">{button.icon}</span>}
          <span className="button-text">{button.text}</span>
        </button>
      ))}
    </div>
  );
};
