import { FC, useState } from 'react';
import { FaqItem } from '../../types';
import { searchFaq } from '../../bot/utils';
import './FAQ.css';

export interface FAQProps {
  faq: FaqItem[];
  onBack: () => void;
}

/**
 * Панель FAQ с аккордеоном и поиском.
 * Ответ раскрывается прямо в карточке вопроса.
 */
export const FAQ: FC<FAQProps> = ({ faq, onBack }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());

  const filteredFaq = searchQuery.trim()
    ? searchFaq(searchQuery, faq.length)?.map((result) => result.item) ?? []
    : faq;

  const toggleExpand = (faqId: number) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(faqId)) {
      newExpanded.delete(faqId);
    } else {
      newExpanded.add(faqId);
    }
    setExpandedItems(newExpanded);
  };

  return (
    <div className="faq">
      <div className="faq-header">
        <button className="back-button" onClick={onBack}>
          ← Назад
        </button>
        <h1 className="faq-title">Частые вопросы</h1>
      </div>

      <div className="faq-search">
        <input
          type="text"
          className="search-input"
          placeholder="Поиск по ключевым словам..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="faq-content">
        {filteredFaq.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <div className="empty-text">Ничего не найдено</div>
            <div className="empty-hint">
              Попробуйте другие ключевые слова или свяжитесь с HR
            </div>
          </div>
        ) : (
          filteredFaq.map((item) => (
            <div
              key={item.id}
              className={`faq-item ${expandedItems.has(item.id) ? 'expanded' : ''}`}
            >
              <div
                className="faq-item-header"
                onClick={() => toggleExpand(item.id)}
              >
                <h3 className="faq-question">{item.question}</h3>
                <span className="faq-toggle">
                  {expandedItems.has(item.id) ? '−' : '+'}
                </span>
              </div>
              {expandedItems.has(item.id) && (
                <div className="faq-answer">{item.answer}</div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
