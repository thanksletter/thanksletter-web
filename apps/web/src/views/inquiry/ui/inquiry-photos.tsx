import { CloseIcon, PlusIcon, ui } from '@thanksletter/ui';
import { useRef } from 'react';

import { INQUIRY_PHOTO_MAX } from '../model/inquiry';
import type { InquiryPhoto } from '../model/use-inquiry-form';
import styles from './inquiry.module.scss';

type InquiryPhotosProps = {
  photos: InquiryPhoto[];
  error: string;
  onFiles: (files: File[]) => void;
  onRemove: (id: string) => void;
};

export function InquiryPhotos({ photos, error, onFiles, onRemove }: InquiryPhotosProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const full = photos.length >= INQUIRY_PHOTO_MAX;
  return (
    <div className={styles.inquirySection}>
      <p className={styles.inquiryLabel}>
        사진 첨부{' '}
        <span className={styles.inquiryLabelSub}>
          {photos.length}/{INQUIRY_PHOTO_MAX}
        </span>
      </p>
      <div className={styles.inquiryPhotos}>
        {!full && (
          <button
            className={styles.inquiryPhotoAdd}
            type="button"
            aria-label="사진 추가"
            onClick={() => inputRef.current?.click()}
          >
            <PlusIcon />
            <span>사진 추가</span>
          </button>
        )}
        {photos.map((photo) => (
          <div key={photo.id} className={styles.inquiryPhoto}>
            <img className={styles.inquiryPhotoImage} src={photo.url} alt={photo.name} />
            <button
              className={ui.photoRemove}
              type="button"
              aria-label="사진 삭제"
              onClick={() => onRemove(photo.id)}
            >
              <CloseIcon />
            </button>
          </div>
        ))}
      </div>
      <input
        ref={inputRef}
        className={ui.visuallyHidden}
        type="file"
        accept="image/*"
        multiple
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          onFiles([...(event.target.files ?? [])]);
          event.target.value = '';
        }}
      />
      <p className={styles.inquiryHint} data-error={error ? '' : undefined}>
        {error ||
          `오류 화면을 함께 보내 주시면 더 빨리 확인할 수 있어요. 최대 ${INQUIRY_PHOTO_MAX}장, 장당 10MB까지 첨부할 수 있어요.`}
      </p>
    </div>
  );
}
