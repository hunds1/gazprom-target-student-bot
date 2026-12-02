import { FC } from 'react';
import { Requirement } from '../../types';
import './Requirements.css';

export interface RequirementsProps {
  requirements: Requirement[];
  onBack: () => void;
}

/**
 * Панель требований к кандидатам и практике
 * Группирует требования по категориям
 */
export const Requirements: FC<RequirementsProps> = ({ requirements, onBack }) => {
  const groupedRequirements = requirements.reduce((acc, req) => {
    if (!acc[req.category]) {
      acc[req.category] = [];
    }
    acc[req.category].push(req);
    return acc;
  }, {} as Record<string, Requirement[]>);

  return (
    <div className="requirements">
      <div className="requirements-header">
        <button className="back-button" onClick={onBack}>
          ← Назад
        </button>
        <h1 className="requirements-title">Требования к кандидатам</h1>
      </div>

      <div className="requirements-content">
        {Object.entries(groupedRequirements).map(([category, items]) => (
          <div key={category} className="requirements-category">
            <h2 className="category-title">{category}</h2>
            <div className="requirements-list">
              {items.map((item) => (
                <div key={item.id} className="requirement-item">
                  <span className="requirement-bullet">•</span>
                  <span className="requirement-text">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="requirements-footer">
        <div className="footer-note">
          <p className="note-text">
            Дополнительные требования могут уточняться в зависимости от выбранного филиала и специальности.
          </p>
        </div>
      </div>
    </div>
  );
};
