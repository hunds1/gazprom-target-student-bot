import { FC } from 'react';
import './MessageBubble.css';

export interface MessageBubbleProps {
  text: string;
  isBot: boolean;
  timestamp?: string;
}

/**
 * Компонент пузыря сообщения
 * Разные стили для bot/user, поддержка markdown-ссылок
 */
export const MessageBubble: FC<MessageBubbleProps> = ({ text, isBot, timestamp }) => {
  // Простая обработка markdown-ссылок [текст](url)
  const formatText = (text: string) => {
    return text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  };

  const formattedText = formatText(text);

  return (
    <div className={`message-bubble ${isBot ? 'bot' : 'user'}`}>
      <div 
        className="message-content"
        dangerouslySetInnerHTML={{ __html: formattedText }}
      />
      {timestamp && <div className="message-timestamp">{timestamp}</div>}
    </div>
  );
};
