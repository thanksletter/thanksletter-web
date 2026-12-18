import { hubCards } from '../../model/hub-cards';
import { useRollingContext } from '../../model/rolling-context';
import { useHubDrag } from '../../model/use-hub-drag';
import styles from '../rolling.module.scss';
import { HubCard } from './hub-card';

export function HubCardGrid() {
  const { ready, state, navigation, hub } = useRollingContext();
  const cards = ready && navigation.view === 'hub' ? hubCards(state.papers, state.userName) : [];
  const keys = cards.map((card) => card.entry.key);
  const { order, dragging, gridRef, handlers } = useHubDrag(keys, state.reorderPapers);
  const byKey = new Map(cards.map((card) => [card.entry.key, card]));
  return (
    <div
      className={styles.paperHubGrid}
      ref={gridRef}
      data-sorting={dragging ? '' : undefined}
      {...handlers}
    >
      {order.flatMap((key) => {
        const card = byKey.get(key);
        if (!card) return [];
        return (
          <HubCard
            key={key}
            card={card}
            dragging={dragging === key}
            onOpen={() => navigation.loadPaper(key, 'push')}
            onRemove={() => hub.deletePaper(card.entry)}
          />
        );
      })}
    </div>
  );
}
