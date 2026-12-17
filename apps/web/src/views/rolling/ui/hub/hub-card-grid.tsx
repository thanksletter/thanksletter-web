import { hubCards } from '../../model/hub-cards';
import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { HubCard } from './hub-card';

export function HubCardGrid() {
  const { ready, state, navigation, hub } = useRollingContext();
  const cards = ready && navigation.view === 'hub' ? hubCards(state.papers, state.userName) : [];
  return (
    <div className={styles.paperHubGrid}>
      {cards.map((card) => (
        <HubCard
          key={card.entry.key}
          card={card}
          onOpen={() => navigation.loadPaper(card.entry.key, 'push')}
          onRemove={() => hub.deletePaper(card.entry)}
        />
      ))}
    </div>
  );
}
