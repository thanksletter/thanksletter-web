'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { initialOf, toneOf } from '../../model/letterbox';
import { type ReaderView } from '../../model/reader-view';
import styles from '../letterbox.module.scss';
import { LetterMenu } from './letter-menu';

type LetterFromProps = { view: ReaderView };

export function LetterFrom({ view }: LetterFromProps) {
  const { person, badge } = view;
  return (
    <div className={styles.inboxLetterFrom}>
      <span className={cx(ui.avatar, ui.small)} data-tone={toneOf(person)}>
        {initialOf(person)}
      </span>
      <span className={styles.inboxLetterTitle}>
        <span>
          <b className={styles.inboxLetterName}>{person.name}</b>
          <span>{view.suffix}</span>
        </span>
        <span className={styles.inboxLetterMeta} hidden={!view.meta}>
          {view.meta}
        </span>
      </span>
      {badge && (
        <span className={cx(ui.badge, ui.status)} data-tone={badge.tone || undefined}>
          {badge.label}
        </span>
      )}
      {view.menu && <LetterMenu menu={view.menu} />}
    </div>
  );
}
