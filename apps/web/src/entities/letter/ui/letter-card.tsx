import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { Ref } from 'react';

import type { LetterCardClasses, LetterCardData } from '../model/letter-card';
import { LetterPhotos } from './letter-photos';

const CARD_FOCUS = 0;

type LetterCardProps = {
  card: LetterCardData;
  classes: LetterCardClasses;
  label?: string;
  ref?: Ref<HTMLElement>;
};

export function LetterCard({ card, classes, label, ref }: LetterCardProps) {
  return (
    <article className={classes.card} tabIndex={CARD_FOCUS} aria-label={label} ref={ref}>
      <p className={cx(ui.letterDate, classes.date)}>{card.date}</p>
      <p className={cx(ui.letterTo, classes.to)}>{card.to}</p>
      <p className={classes.body}>{card.body}</p>
      <LetterPhotos
        photos={card.photos}
        className={classes.photos}
        photoClassName={classes.photo}
      />
      <p className={cx(ui.letterSign, classes.sign)}>{card.sign}</p>
    </article>
  );
}
