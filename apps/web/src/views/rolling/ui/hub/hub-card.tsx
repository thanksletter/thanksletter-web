import type { HubCardData } from '../../model/hub-cards';
import { RemoveMark } from '../common/remove-mark';
import styles from '../rolling.module.scss';
import { HubCardPreview } from './hub-card-preview';

type HubCardProps = {
  card: HubCardData;
  onPrepare: () => void;
  onOpen: () => void;
  onRemove: () => void;
};

export function HubCard({ card, onPrepare, onOpen, onRemove }: HubCardProps) {
  return (
    <button
      className={styles.paperCard}
      type="button"
      onPointerEnter={onPrepare}
      onFocus={onPrepare}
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
      <RemoveMark className={styles.paperCardRemove} handle="hub-remove" label="롤링 페이퍼 삭제" />
    </button>
  );
}
