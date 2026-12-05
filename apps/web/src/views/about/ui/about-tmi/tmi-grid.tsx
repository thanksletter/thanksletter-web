import type { TmiCardData } from '../../model/tmi';
import styles from '../about-page.module.scss';
import { TmiCard } from './tmi-card';

type TmiGridProps = {
  cards: TmiCardData[];
};

export function TmiGrid({ cards }: TmiGridProps) {
  return (
    <ul className={styles.aboutTmiGrid}>
      {cards.map((card) => (
        <TmiCard key={card.title} card={card} />
      ))}
    </ul>
  );
}
