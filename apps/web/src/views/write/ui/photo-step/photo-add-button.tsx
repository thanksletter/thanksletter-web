import { PlusIcon, ui } from '@thanksletter/ui';
import { useRef } from 'react';

import styles from '../write-page.module.scss';

type PhotoAddButtonProps = { disabled: boolean; onFiles: (files: File[]) => void };

export function PhotoAddButton({ disabled, onFiles }: PhotoAddButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <button
        className={styles.photoAdd}
        type="button"
        aria-label="사진 추가"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        <PlusIcon />
      </button>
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
    </>
  );
}
