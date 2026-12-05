import { Avatar, type AvatarTone } from '@thanksletter/ui';

import type { Recipient } from '../../model/types';
import styles from '../write-page.module.scss';

type RecipientChosenProps = { recipient: Recipient };

export function RecipientChosen({ recipient }: RecipientChosenProps) {
  return (
    <span className={styles.recipientChosen}>
      <Avatar small tone={recipient.tone as AvatarTone}>
        {recipient.name.slice(0, 1)}
      </Avatar>
      <span className={styles.recipientChosenName}>{recipient.name}</span>
    </span>
  );
}
