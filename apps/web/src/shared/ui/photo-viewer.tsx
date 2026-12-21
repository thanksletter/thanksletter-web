'use client';

import { ChevronIcon, CloseIcon } from '@thanksletter/ui';
import { Layer } from '@thanksletter/ui/layer';
import { type KeyboardEvent, type PointerEvent, useRef } from 'react';

import styles from './photo-viewer.module.scss';

const SWIPE_PX = 40;

type PhotoViewerProps = {
  photos: string[];
  index: number | null;
  onMove: (index: number) => void;
  onClose: () => void;
};

export const photoButtonClass = styles.photoButton;

export function PhotoViewer({ photos, index, onMove, onClose }: PhotoViewerProps) {
  const startX = useRef<number | null>(null);
  const open = index !== null && photos[index] !== undefined;
  const current = open ? index : 0;
  const many = photos.length > 1;
  const move = (step: number) => {
    if (!many) return;
    onMove((current + step + photos.length) % photos.length);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  };
  const onPointerDown = (event: PointerEvent) => {
    startX.current = event.clientX;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (startX.current === null) return;
    const delta = event.clientX - startX.current;
    startX.current = null;
    if (Math.abs(delta) >= SWIPE_PX) move(delta < 0 ? 1 : -1);
  };

  return (
    <Layer
      open={open}
      onClose={onClose}
      className={styles.photoViewer}
      aria-label="사진 크게 보기"
      onKeyDown={onKeyDown}
    >
      {open && (
        <>
          <img
            className={styles.photoViewerImage}
            src={photos[current]}
            alt={`사진 ${current + 1}`}
            draggable={false}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
          />
          <button
            type="button"
            className={styles.photoViewerClose}
            aria-label="닫기"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
          {many && (
            <>
              <button
                type="button"
                className={styles.photoViewerPrev}
                aria-label="이전 사진"
                onClick={() => move(-1)}
              >
                <ChevronIcon />
              </button>
              <button
                type="button"
                className={styles.photoViewerNext}
                aria-label="다음 사진"
                onClick={() => move(1)}
              >
                <ChevronIcon />
              </button>
              <p className={styles.photoViewerCount} aria-live="polite">
                {current + 1} / {photos.length}
              </p>
            </>
          )}
        </>
      )}
    </Layer>
  );
}
