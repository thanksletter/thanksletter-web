import { isRead, type Letter } from '@/entities/letter';

import styles from '../letterbox.module.scss';
import { ReceivedItem } from './received-item';

type ReceivedGroupProps = {
  letters: Letter[];
  currentCode?: string;
  onOpen: (code: string) => void;
};

export function ReceivedGroup({ letters, currentCode, onOpen }: ReceivedGroupProps) {
  return (
    <div className={styles.inboxGroup}>
      {letters.map((letter) => (
        <ReceivedItem
          key={letter.code}
          letter={letter}
          unread={!isRead(letter.code)}
          current={letter.code === currentCode}
          onOpen={() => onOpen(letter.code)}
        />
      ))}
    </div>
  );
}
