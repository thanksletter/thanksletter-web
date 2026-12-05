'use client';

import { useEffect, useRef } from 'react';

import { LetterCard, type LetterCardClasses, type LetterCardData } from '@/entities/letter';

import styles from '../letterbox.module.scss';

const READER_CARD_CLASSES: LetterCardClasses = {
  card: styles.giftCard,
  date: styles.giftDate,
  to: styles.giftTo,
  body: styles.giftBody,
  sign: styles.giftSign,
  photos: styles.letterPhotos,
  photo: styles.letterPhotosImage,
};

type ReaderCardProps = { code: string; card: LetterCardData };

export function ReaderCard({ code, card }: ReaderCardProps) {
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (cardRef.current) cardRef.current.scrollTop = 0;
  }, [code]);

  return <LetterCard card={card} classes={READER_CARD_CLASSES} ref={cardRef} />;
}
