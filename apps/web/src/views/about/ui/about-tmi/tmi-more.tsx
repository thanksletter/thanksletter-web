import type { TmiCardData } from '../../model/tmi';
import styles from '../about-page.module.scss';
import { TmiGrid } from './tmi-grid';

type TmiMoreProps = {
  cards: TmiCardData[];
};

export function TmiMore({ cards }: TmiMoreProps) {
  return (
    <details className={styles.aboutMore}>
      <summary className={styles.aboutMoreToggle}>{`TMI ${cards.length}개 더 보기`}</summary>
      <TmiGrid cards={cards} />
    </details>
  );
}
