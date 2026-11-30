import { FC, useEffect, useRef } from 'react';
import { MessageBubble } from './MessageBubble';
import { QuickReplies, QuickReplyButton } from './QuickReplies';
import './ChatWindow.css';

export interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp?: string;
}

export interface ChatWindowProps {
  messages: Message[];
  quickReplies: QuickReplyButton[];
  onQuickReply: (action: string) => void;
  showInput?: boolean;
  onSendMessage?: (text: string) => void;
}

/**
 * Компонент чат-окна
 * Пузыри сообщений, автоскролл вниз, поле ввода (опционально)
 */
export const ChatWindow: FC<ChatWindowProps> = ({
  messages,
  quickReplies,
  onQuickReply,
  showInput = false,
  onSendMessage,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Автоскролл вниз при новых сообщениях
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && onSendMessage && inputRef.current) {
      const text = inputRef.current.value.trim();
      if (text) {
        onSendMessage(text);
        inputRef.current.value = '';
      }
    }
  };

  const handleSendClick = () => {
    if (onSendMessage && inputRef.current) {
      const text = inputRef.current.value.trim();
      if (text) {
        onSendMessage(text);
        inputRef.current.value = '';
      }
    }
  };

  return (
    <div className="chat-window">
      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">💬</div>
            <div className="empty-text">Начните диалог</div>
          </div>
        )}
        
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            text={message.text}
            isBot={message.isBot}
            timestamp={message.timestamp}
          />
        ))}
        
        <div ref={messagesEndRef} />
      </div>

      {quickReplies.length > 0 && (
        <div className="chat-quick-replies">
          <QuickReplies buttons={quickReplies} onButtonClick={onQuickReply} />
        </div>
      )}

      {showInput && (
        <div className="chat-input-container">
          <input
            ref={inputRef}
            type="text"
            className="chat-input"
            placeholder="Введите сообщение..."
            onKeyPress={handleKeyPress}
          />
          <button className="chat-send-button" onClick={handleSendClick}>
            ➤
          </button>
        </div>
      )}
    </div>
  );
};
