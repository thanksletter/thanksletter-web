import { CloseIcon, ui } from '@thanksletter/ui';

import type { Photo } from '../../model/types';
import styles from '../write-page.module.scss';

const STATE_TEXT = { loading: '첨부 중', failed: '첨부하지 못했어요', done: '' };

type PhotoSlotProps = { photo: Photo; onRemove: () => void };

export function PhotoSlot({ photo, onRemove }: PhotoSlotProps) {
  return (
    <div className={ui.photoSlot} data-state={photo.status}>
      <img
        className={ui.photoSlotImage}
        alt="첨부한 사진"
        hidden={!photo.url}
        src={photo.url || undefined}
      />
      <span className={styles.photoSlotState}>{STATE_TEXT[photo.status]}</span>
      <button className={ui.photoRemove} type="button" aria-label="사진 삭제" onClick={onRemove}>
        <CloseIcon />
      </button>
    </div>
  );
}
