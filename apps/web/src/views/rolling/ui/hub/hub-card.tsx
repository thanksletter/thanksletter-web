import { MINE } from '@/entities/rolling-paper';

import type { HubCardData } from '../../model/hub-cards';
import { RemoveMark } from '../common/remove-mark';
import styles from '../rolling.module.scss';
import { HubCardPreview } from './hub-card-preview';

type HubCardProps = {
  card: HubCardData;
  onPrepare: () => void;
  dragging: boolean;
  onOpen: () => void;
  onRemove: () => void;
};

export function HubCard({ card, dragging, onPrepare, onOpen, onRemove }: HubCardProps) {
  const movable = card.entry.key !== MINE;
  return (
    <button
      className={styles.paperCard}
      type="button"
      onPointerEnter={onPrepare}
      onFocus={onPrepare}
      data-paper-key={card.entry.key}
      data-movable={movable ? '' : undefined}
      data-dragging={dragging ? '' : undefined}
      onClick={(event) => {
        if ((event.target as Element).closest('[data-handle="hub-remove"]')) onRemove();
        else onOpen();
      }}
    >
      <HubCardPreview background={card.background} dots={card.dots} />
      <span className={styles.paperCardName}>{card.entry.name}</span>
      <span className={styles.paperCardDesc} hidden={!card.desc}>
        {card.desc}
      </span>
      <span className={styles.paperCardBadge} hidden={card.fresh === 0}>
        새 {card.fresh}
      </span>
      {movable && (
        <RemoveMark
          className={styles.paperCardRemove}
          handle="hub-remove"
          label={card.made ? '롤링 페이퍼 삭제' : '롤링 페이퍼에서 나가기'}
        />
      )}
    </button>
  );
}
