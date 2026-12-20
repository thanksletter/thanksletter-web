import { type Letter, preview, STATUS } from '@/entities/letter';

import { itemKey } from '../../model/letterbox';
import styles from '../letterbox.module.scss';
import { type ItemMenuAnchor, SentItem } from './sent-item';
import { SentItemMenu } from './sent-item-menu';

type SentGroupProps = {
  letters: Letter[];
  currentCode?: string;
  anchor?: ItemMenuAnchor;
  onOpen: (code: string) => void;
};

export function SentGroup({ letters, currentCode, anchor, onOpen }: SentGroupProps) {
  return (
    <div className={styles.inboxGroup}>
      {letters.map((letter) => {
        const status = STATUS[letter.status ?? 'unread'];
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
            menuKey={itemKey('sent', letter.code)}
            anchor={anchor}
            menu={<SentItemMenu letter={letter} />}
          />
        );
      })}
    </div>
  );
}
