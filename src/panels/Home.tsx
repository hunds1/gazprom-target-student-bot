import { FC, useState, useEffect } from 'react';
import { Panel, PanelHeader } from '@vkontakte/vkui';
import { NavIdProps } from '@vkontakte/vkui';

import { BotState, BotContext, BotStateType } from '../bot/states';
import { transition } from '../bot/machine';
import { handleState } from '../bot/handlers';
import { ChatWindow, Message, QuickReplyButton } from '../components';
import { MainMenu } from '../components';
import { searchFaq } from '../bot/utils';

export interface HomeProps extends NavIdProps {
}

export const Home: FC<HomeProps> = ({ id }) => {
  const [state, setState] = useState<BotStateType>(BotState.MAIN_MENU);
  const [context, setContext] = useState<BotContext>({});
  const [messages, setMessages] = useState<Message[]>([]);
  const [showMenu, setShowMenu] = useState(true);

  // Инициализация бота при загрузке
  useEffect(() => {
    if (state === BotState.MAIN_MENU && messages.length === 0) {
      setShowMenu(true);
    }
  }, [state, messages.length]);

  const handleAction = (action: string) => {
    // Обработка действия через state machine
    const result = transition(state, action as any, context);
    setState(result.nextState);
    setContext(result.context);

    // Добавляем сообщения бота
    const handlerResult = handleState(result.nextState, result.context);
    const botMessage: Message = {
      id: `bot-${Date.now()}`,
      text: handlerResult.message,
      isBot: true,
      timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, botMessage]);

    // Скрываем меню после выбора
    if (action !== 'NAVIGATE_MAIN_MENU') {
      setShowMenu(false);
    }
  };

  const handleSendMessage = (text: string) => {
    // Добавляем сообщение пользователя
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      text,
      isBot: false,
      timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, userMessage]);

    // Поиск по FAQ
    const searchResults = searchFaq(text, 3);
    if (searchResults) {
      const faqAnswer = searchResults[0]?.item.answer || 'По вашему запросу ничего не найдено. Попробуйте переформулировать вопрос.';
      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        text: faqAnswer,
        isBot: true,
        timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, botMessage]);
    } else {
      // Fallback
      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        text: 'Я вас не понимаю. Выберите действие из меню или задайте другой вопрос.',
        isBot: true,
        timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, botMessage]);
    }
  };

  const handlerResult = handleState(state, context);
  const quickReplies: QuickReplyButton[] = handlerResult.buttons.map(btn => ({
    id: btn.id,
    text: btn.text,
    action: btn.action,
    icon: btn.icon,
    isPriority: false,
  }));

  return (
    <Panel id={id}>
      <PanelHeader>Практика Газпром трансгаз Югорск</PanelHeader>
      
      {showMenu && state === BotState.MAIN_MENU ? (
        <MainMenu onButtonClick={handleAction} />
      ) : (
        <ChatWindow
          messages={messages}
          quickReplies={quickReplies}
          onQuickReply={handleAction}
          showInput={true}
          onSendMessage={handleSendMessage}
        />
      )}
    </Panel>
  );
};
