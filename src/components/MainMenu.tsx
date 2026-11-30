import { FC } from 'react';
import { QuickReplies, QuickReplyButton } from './QuickReplies';
import './MainMenu.css';

export interface MainMenuProps {
  onButtonClick: (action: string) => void;
}

/**
 * Главное меню
 * 6 кнопок с эмодзи, приоритетные (В) сверху и визуально выделены
 */
export const MainMenu: FC<MainMenuProps> = ({ onButtonClick }) => {
  const menuButtons: QuickReplyButton[] = [
    {
      id: 'contact',
      text: 'Контакты специалиста',
      action: 'NAVIGATE_CONTACT',
      icon: '📞',
      isPriority: true,
    },
    {
      id: 'docs',
      text: 'Требования и документы',
      action: 'NAVIGATE_DOCS',
      icon: '📄',
      isPriority: true,
    },
    {
      id: 'branches',
      text: 'Филиалы',
      action: 'NAVIGATE_BRANCHES',
      icon: '🏢',
      isPriority: false,
    },
    {
      id: 'practice',
      text: 'Запись на практику',
      action: 'NAVIGATE_PRACTICE',
      icon: '✍️',
      isPriority: false,
    },
    {
      id: 'faq',
      text: 'FAQ',
      action: 'NAVIGATE_FAQ',
      icon: '❓',
      isPriority: false,
    },
    {
      id: 'reminders',
      text: 'Напоминания',
      action: 'NAVIGATE_REMINDERS',
      icon: '🔔',
      isPriority: false,
    },
  ];

  return (
    <div className="main-menu">
      <div className="main-menu-header">
        <h1 className="main-menu-title">Практика Газпром трансгаз Югорск</h1>
        <p className="main-menu-subtitle">Выберите действие:</p>
      </div>
      <QuickReplies buttons={menuButtons} onButtonClick={onButtonClick} />
    </div>
  );
};
