import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import type { TmiTone } from '../../model/tmi';
import styles from '../about-page.module.scss';
import { tmiToneClass } from './tmi-tone-class';

type TmiNoteProps = {
  tone: TmiTone;
  children: ReactNode;
};

export function TmiNote({ tone, children }: TmiNoteProps) {
  return (
    <aside className={cx(styles.aboutTmi, tmiToneClass[tone])}>
      <p className={styles.aboutTmiLabel}>TMI</p>
      <p className={styles.aboutTmiText}>{children}</p>
    </aside>
  );
}
