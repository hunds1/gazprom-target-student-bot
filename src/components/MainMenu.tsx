import { FC, useRef } from 'react';
import { QuickReplies, QuickReplyButton } from './QuickReplies';
import './MainMenu.css';

export interface MainMenuProps {
  onButtonClick: (action: string) => void;
  /** Скрытый вход в админку: 5 быстрых тапов по заголовку. */
  onAdminTrigger?: () => void;
}

const ADMIN_TAPS_REQUIRED = 5;
const ADMIN_TAP_TIMEOUT_MS = 1500;

/**
 * Главное меню
 * 6 кнопок с эмодзи, приоритетные (В) сверху и визуально выделены.
 * Скрытый вход в админку: 5 быстрых тапов по заголовку.
 */
export const MainMenu: FC<MainMenuProps> = ({ onButtonClick, onAdminTrigger }) => {
  const adminTapsRef = useRef(0);
  const adminTapTimerRef = useRef<number | null>(null);

  const handleTitleTap = () => {
    if (!onAdminTrigger) return;

    if (adminTapTimerRef.current !== null) {
      window.clearTimeout(adminTapTimerRef.current);
    }

    adminTapsRef.current += 1;

    if (adminTapsRef.current >= ADMIN_TAPS_REQUIRED) {
      adminTapsRef.current = 0;
      adminTapTimerRef.current = null;
      onAdminTrigger();
      return;
    }

    adminTapTimerRef.current = window.setTimeout(() => {
      adminTapsRef.current = 0;
      adminTapTimerRef.current = null;
    }, ADMIN_TAP_TIMEOUT_MS);
  };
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
        <h1 className="main-menu-title" onClick={handleTitleTap}>
          Практика Газпром трансгаз Югорск
        </h1>
        <p className="main-menu-subtitle">Выберите действие:</p>
      </div>
      <QuickReplies buttons={menuButtons} onButtonClick={onButtonClick} />

      {/* Временная кнопка входа в админку (позже уберём, останется скрытый вход) */}
      {onAdminTrigger && (
        <button
          type="button"
          className="main-menu-admin-button"
          onClick={onAdminTrigger}
        >
          ⚙️ Админ-панель
        </button>
      )}
    </div>
  );
};
