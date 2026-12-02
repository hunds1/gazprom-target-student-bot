import { FC } from 'react';
import { FaqItem } from '../../types';
import './FAQAnswer.css';

export interface FAQAnswerProps {
  faq: FaqItem;
  onBack: () => void;
}

/**
 * Панель ответа на вопрос FAQ
 * Показывает вопрос и ответ отдельно
 */
export const FAQAnswer: FC<FAQAnswerProps> = ({ faq, onBack }) => {
  return (
    <div className="faq-answer">
      <div className="faq-answer-header">
        <button className="back-button" onClick={onBack}>
          ← Назад
        </button>
        <h1 className="faq-answer-title">Ответ на вопрос</h1>
      </div>

      <div className="faq-answer-content">
        <div className="faq-answer-question">
          <h2 className="question-label">Вопрос:</h2>
          <p className="question-text">{faq.question}</p>
        </div>

        <div className="faq-answer-response">
          <h2 className="answer-label">Ответ:</h2>
          <p className="answer-text">{faq.answer}</p>
        </div>

        <div className="faq-answer-keywords">
          <h3 className="keywords-label">Ключевые слова:</h3>
          <div className="keywords-list">
            {faq.keywords.map((keyword, index) => (
              <span key={index} className="keyword-tag">
                {keyword}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="faq-answer-footer">
        <button className="back-button" onClick={onBack}>
          Вернуться к списку
        </button>
      </div>
    </div>
  );
};
