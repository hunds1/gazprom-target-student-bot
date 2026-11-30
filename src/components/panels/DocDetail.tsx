import { FC } from 'react';
import { Document } from '../../types';
import './DocDetail.css';

export interface DocDetailProps {
  doc: Document;
  onBack: () => void;
}

/**
 * Панель деталей документа
 * Показывает полный список документов и формы
 */
export const DocDetail: FC<DocDetailProps> = ({ doc, onBack }) => {
  return (
    <div className="doc-detail">
      <div className="doc-detail-header">
        <button className="back-button" onClick={onBack}>
          ← Назад
        </button>
        <h1 className="doc-detail-title">{doc.title}</h1>
      </div>

      <div className="doc-detail-content">
        <div className="doc-detail-section">
          <h2 className="section-title">Необходимые документы</h2>
          <div className="doc-items-list">
            {doc.items.map((item, index) => (
              <div key={index} className="doc-item">
                <span className="doc-item-bullet">•</span>
                <span className="doc-item-text">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {doc.forms.length > 0 && (
          <div className="doc-detail-section">
            <h2 className="section-title">Формы и бланки</h2>
            <div className="doc-forms-list">
              {doc.forms.map((form, index) => (
                <div key={index} className="doc-form-item">
                  <span className="doc-form-name">{form.name}</span>
                  {form.url ? (
                    <a
                      href={form.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="doc-form-link"
                    >
                      Скачать
                    </a>
                  ) : (
                    <span className="doc-form-unavailable">
                      Форма предоставляется HR
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
