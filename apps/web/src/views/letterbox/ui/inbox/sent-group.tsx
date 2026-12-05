import { type Letter, preview, STATUS, statusOf } from '@/entities/letter';

import styles from '../letterbox.module.scss';
import { SentItem } from './sent-item';

type SentGroupProps = {
  letters: Letter[];
  currentCode?: string;
  onOpen: (code: string) => void;
};

export function SentGroup({ letters, currentCode, onOpen }: SentGroupProps) {
  return (
    <div className={styles.inboxGroup}>
      {letters.map((letter) => {
        const status = STATUS[statusOf(letter)];
        return (
          <SentItem
            key={letter.code}
            code={letter.code}
            person={letter.to}
            date={letter.short ?? letter.date}
            sub={preview(letter.body ?? '')}
            label={status.label}
            tone={status.tone}
            current={letter.code === currentCode}
            onOpen={() => onOpen(letter.code)}
          />
        );
      })}
    </div>
  );
}
