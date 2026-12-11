import { FC, useEffect, useState } from 'react';
import { Document } from '../../types';
import './DocsList.css';

export interface DocsListProps {
  documents: Document[];
  onBack: () => void;
  onSelectDoc: (docId: number) => void;
}

const CHECKLIST_STORAGE_KEY = 'user_docs_checklist';

/** Загрузка личного чек-листа документов из localStorage. */
function loadChecklist(): Set<number> {
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((id): id is number => typeof id === 'number'));
    }
    return new Set();
  } catch (error) {
    console.error('Ошибка загрузки чек-листа документов:', error);
    return new Set();
  }
}

/**
 * Панель списка документов с чекбоксами.
 * Чекбоксы — личный чек-лист студента, сохраняется в localStorage
 * по ключу 'user_docs_checklist' (не отправляется на сервер).
 */
export const DocsList: FC<DocsListProps> = ({ documents, onBack, onSelectDoc }) => {
  const [checkedDocs, setCheckedDocs] = useState<Set<number>>(loadChecklist);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(Array.from(checkedDocs)));
    } catch (error) {
      console.error('Ошибка сохранения чек-листа документов:', error);
    }
  }, [checkedDocs]);

  const toggleDoc = (docId: number) => {
    const newChecked = new Set(checkedDocs);
    if (newChecked.has(docId)) {
      newChecked.delete(docId);
    } else {
      newChecked.add(docId);
    }
    setCheckedDocs(newChecked);
  };

  const handleSelectDoc = (docId: number) => {
    onSelectDoc(docId);
  };

  return (
    <div className="docs-list">
      <div className="docs-list-header">
        <button className="back-button" onClick={onBack}>
          ← Назад
        </button>
        <h1 className="docs-list-title">Документы для практики</h1>
      </div>

      <div className="docs-list-content">
        {documents.map((doc) => (
          <div key={doc.id} className="doc-card">
            <div className="doc-card-header">
              <input
                type="checkbox"
                className="doc-checkbox"
                checked={checkedDocs.has(doc.id)}
                onChange={() => toggleDoc(doc.id)}
                id={`doc-${doc.id}`}
              />
              <label htmlFor={`doc-${doc.id}`} className="doc-title">
                {doc.title}
              </label>
            </div>
            <div className="doc-items-preview">
              {doc.items.slice(0, 3).map((item, index) => (
                <div key={index} className="doc-item-preview">
                  • {item}
                </div>
              ))}
              {doc.items.length > 3 && (
                <div className="doc-items-more">
                  +{doc.items.length - 3} ещё
                </div>
              )}
            </div>
            <button
              className="doc-details-button"
              onClick={() => handleSelectDoc(doc.id)}
            >
              Подробнее
            </button>
          </div>
        ))}
      </div>

      <div className="docs-list-footer">
        <div className="docs-summary">
          Отмечено: {checkedDocs.size} из {documents.length}
        </div>
      </div>
    </div>
  );
};
