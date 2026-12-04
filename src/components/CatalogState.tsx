import { FC } from 'react';
import { Div, Button, Placeholder, Skeleton } from '@vkontakte/vkui';

/** Скелетон загрузки справочных данных (филиалы/документы/FAQ). */
export const CatalogSkeleton: FC = () => (
  <Div>
    <Skeleton width="60%" height={20} />
    <div style={{ marginTop: 12 }}>
      <Skeleton width="100%" height={64} />
    </div>
    <div style={{ marginTop: 12 }}>
      <Skeleton width="100%" height={64} />
    </div>
    <div style={{ marginTop: 12 }}>
      <Skeleton width="100%" height={64} />
    </div>
    <div style={{ marginTop: 12 }}>
      <Skeleton width="80%" height={20} />
    </div>
  </Div>
);

export interface CatalogErrorProps {
  onRetry: () => void;
}

/** Экран ошибки загрузки с кнопкой «Повторить». */
export const CatalogError: FC<CatalogErrorProps> = ({ onRetry }) => (
  <Div>
    <Placeholder icon={<span>⚠️</span>} title="Не удалось загрузить данные">
      Проверьте подключение к интернету и попробуйте ещё раз.
    </Placeholder>
    <Div>
      <Button size="l" stretched mode="primary" onClick={onRetry}>
        Повторить
      </Button>
    </Div>
  </Div>
);
