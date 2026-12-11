import { FC } from 'react';
import { Branch } from '../../types';
import './BranchCard.css';

export interface BranchCardProps {
  branch: Branch;
  onBack: () => void;
  onPractice: () => void;
  onContact: () => void;
}

/**
 * Пытается разобрать координаты вида "широта,долгота".
 * Если координаты отсутствуют или некорректны — возвращает null.
 */
function parseCoordinates(value: string | null): { lat: number; lon: number } | null {
  if (!value) {
    return null;
  }

  const parts = value.split(',').map((part) => Number(part.trim()));
  if (parts.length !== 2 || parts.some((part) => Number.isNaN(part))) {
    return null;
  }

  return { lat: parts[0], lon: parts[1] };
}

/**
 * Панель карточки филиала
 * Показывает детальную информацию о филиале
 */
export const BranchCard: FC<BranchCardProps> = ({ branch, onBack, onPractice, onContact }) => {
  const formatValue = (value: string | null) => value || 'Информация уточняется';
  const phone = branch.phone?.trim() || '';
  const email = branch.email?.trim() || '';
  const hrContact = branch.hrContact?.trim() || '';
  const coordinates = parseCoordinates(branch.coordinates);
  const mapSearchUrl = `https://yandex.ru/maps/?text=${encodeURIComponent(branch.address)}`;
  const mapWidgetUrl = coordinates
    ? `https://yandex.ru/map-widget/v1/?ll=${coordinates.lon}%2C${coordinates.lat}&z=15&pt=${coordinates.lon}%2C${coordinates.lat}`
    : null;

  return (
    <div className="branch-card">
      <div className="branch-card-header">
        <button className="back-button" onClick={onBack}>
          ← Назад
        </button>
        <h1 className="branch-card-title">{branch.name}</h1>
        <span className="branch-card-region">{branch.region}</span>
      </div>

      <div className="branch-card-content">
        <div className="branch-card-section">
          <h2 className="section-title">Описание</h2>
          <p className="section-text">{branch.description}</p>
        </div>

        <div className="branch-card-section">
          <h2 className="section-title">Адрес</h2>
          <p className="section-text">{branch.address}</p>
        </div>

        <div className="branch-card-section">
          <h2 className="section-title">Контакты</h2>
          <p className="section-text">
            HR-специалист:{' '}
            {hrContact || <span className="contact-placeholder">Информация уточняется</span>}
          </p>
          <p className="section-text">
            Телефон:{' '}
            {phone || <span className="contact-placeholder">Информация уточняется</span>}
          </p>
          <p className="section-text">
            Email:{' '}
            {email || <span className="contact-placeholder">Информация уточняется</span>}
          </p>
        </div>

        <div className="branch-card-section">
          <h2 className="section-title">На карте</h2>
          {mapWidgetUrl ? (
            <iframe
              className="branch-map-frame"
              src={mapWidgetUrl}
              title={`Карта: ${branch.name}`}
              loading="lazy"
              allowFullScreen
            />
          ) : (
            <div className="branch-map-placeholder">
              <div className="branch-map-placeholder-icon">🗺️</div>
              <p className="branch-map-placeholder-text">
                Точные координаты уточняются. Адрес: {branch.address}
              </p>
              <a
                className="branch-map-link"
                href={mapSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Открыть в Яндекс.Картах
              </a>
            </div>
          )}
        </div>

        <div className="branch-card-section">
          <h2 className="section-title">Специальности</h2>
          <div className="specializations-list">
            {branch.specializations.map((spec, index) => (
              <span key={index} className="specialization-tag">
                {spec}
              </span>
            ))}
          </div>
        </div>

        {branch.transport && (
          <div className="branch-card-section">
            <h2 className="section-title">Транспорт</h2>
            <p className="section-text">{branch.transport}</p>
            {branch.transportCost && (
              <p className="section-subtext">Стоимость: {branch.transportCost}</p>
            )}
          </div>
        )}

        {branch.dormitory && (
          <div className="branch-card-section">
            <h2 className="section-title">Общежитие</h2>
            <p className="section-text">{branch.dormitory}</p>
            {branch.dormitoryCost && (
              <p className="section-subtext">Стоимость: {branch.dormitoryCost}</p>
            )}
          </div>
        )}

        {branch.salaryWithoutQualification && (
          <div className="branch-card-section">
            <h2 className="section-title">Зарплата</h2>
            <p className="section-text">
              Без квалификации: {formatValue(branch.salaryWithoutQualification)}
            </p>
            {branch.salaryWithQualification && (
              <p className="section-subtext">
                С квалификацией: {formatValue(branch.salaryWithQualification)}
              </p>
            )}
          </div>
        )}

        {branch.climate && (
          <div className="branch-card-section">
            <h2 className="section-title">Климатические условия</h2>
            <p className="section-text">{branch.climate}</p>
          </div>
        )}

        {branch.population && (
          <div className="branch-card-section">
            <h2 className="section-title">Население</h2>
            <p className="section-text">~{branch.population} человек</p>
          </div>
        )}
      </div>

      <div className="branch-card-footer">
        <button className="action-button primary" onClick={onPractice}>
          ✍️ Записаться на практику
        </button>
        <button className="action-button secondary" onClick={onContact}>
          📞 Контакты HR
        </button>
      </div>
    </div>
  );
};
