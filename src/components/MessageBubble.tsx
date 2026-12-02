import { FC, ReactNode } from 'react';
import './MessageBubble.css';

export interface MessageBubbleProps {
  text: string;
  isBot: boolean;
  timestamp?: string;
}

/**
 * Преобразует markdown-ссылки [текст](url) в React-элементы.
 * Текст экранируется автоматически (без dangerouslySetInnerHTML).
 */
function renderText(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = linkRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    parts.push(
      <a
        key={`link-${match.index}`}
        href={match[2]}
        target="_blank"
        rel="noopener noreferrer"
      >
        {match[1]}
      </a>
    );

    lastIndex = linkRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

/**
 * Компонент пузыря сообщения
 * Разные стили для bot/user, поддержка markdown-ссылок
 */
export const MessageBubble: FC<MessageBubbleProps> = ({ text, isBot, timestamp }) => {
  return (
    <div className={`message-bubble ${isBot ? 'bot' : 'user'}`}>
      <div className="message-content">{renderText(text)}</div>
      {timestamp && <div className="message-timestamp">{timestamp}</div>}
    </div>
  );
};
