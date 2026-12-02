import { FC } from 'react';
import { Branch } from '../../types';
import './ContactInfo.css';

export interface ContactInfoProps {
  branch: Branch | null;
  onBack: () => void;
  onCall: (phone: string) => void;
  onEmail: (email: string) => void;
}

/**
 * Панель контактов HR-специалиста
 * При branch === null показывает общий контакт (головной офис)
 */
export const ContactInfo: FC<ContactInfoProps> = ({ branch, onBack, onCall, onEmail }) => {
  const name = branch?.name || 'ООО "Газпром трансгаз Югорск"';
  const region = branch?.region || 'ХМАО-Югра';
  const address = branch?.address || 'г. Югорск, Ханты-Мансийский автономный округ';
  const phone = branch?.phone || null;
  const email = branch?.email || null;
  const hrContact = branch?.hrContact || 'Требует уточнения';
  const description = branch?.description || 'Центральный офис ООО «Газпром трансгаз Югорск». Город с развитой инфраструктурой.';

  const handleCall = () => {
    if (phone && phone !== 'Требует уточнения') {
      onCall(phone);
    }
  };

  const handleEmail = () => {
    if (email && email !== 'Требует уточнения') {
      onEmail(email);
    }
  };

  const isPhoneAvailable = phone !== null && phone !== 'Требует уточнения';
  const isEmailAvailable = email !== null && email !== 'Требует уточнения';

  return (
    <div className="contact-info">
      <div className="contact-info-header">
        <button className="back-button" onClick={onBack}>
          ← Назад
        </button>
        <h1 className="contact-info-title">Контакты HR-специалиста</h1>
      </div>

      <div className="contact-info-card">
        <div className="contact-info-section">
          <h2 className="section-title">{name}</h2>
          <p className="section-subtitle">{region}</p>
          <p className="section-description">{description}</p>
        </div>

        <div className="contact-info-section">
          <h3 className="section-heading">Адрес</h3>
          <p className="section-text">{address}</p>
        </div>

        <div className="contact-info-section">
          <h3 className="section-heading">HR-специалист</h3>
          <p className="section-text">{hrContact}</p>
        </div>

        <div className="contact-info-section">
          <h3 className="section-heading">Телефон</h3>
          <p className="section-text">{phone || 'Требует уточнения'}</p>
          <button
            className={`contact-button ${isPhoneAvailable ? 'available' : 'disabled'}`}
            onClick={handleCall}
            disabled={!isPhoneAvailable}
          >
            📞 Позвонить
          </button>
        </div>

        <div className="contact-info-section">
          <h3 className="section-heading">Email</h3>
          <p className="section-text">{email || 'Требует уточнения'}</p>
          <button
            className={`contact-button ${isEmailAvailable ? 'available' : 'disabled'}`}
            onClick={handleEmail}
            disabled={!isEmailAvailable}
          >
            ✉️ Написать
          </button>
        </div>

        <div className="contact-info-section">
          <h3 className="section-heading">График работы</h3>
          <p className="section-text">9:00-18:00, пн-пт</p>
        </div>
      </div>
    </div>
  );
};
