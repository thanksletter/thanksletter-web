import { type Letter, LetterCard, type LetterCardClasses, letterCardOf } from '@/entities/letter';

import styles from '../letter-page.module.scss';

const GIFT_CARD_CLASSES: LetterCardClasses = {
  card: styles.giftCard,
  date: styles.giftLetterDate,
  to: styles.giftLetterTo,
  body: styles.giftBody,
  sign: styles.giftLetterSign,
  photos: styles.letterPhotos,
  photo: styles.giftPhoto,
};

type GiftCardProps = { letter: Letter };

export function GiftCard({ letter }: GiftCardProps) {
  return <LetterCard card={letterCardOf(letter)} classes={GIFT_CARD_CLASSES} label="편지 내용" />;
}
