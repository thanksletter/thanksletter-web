'use client';

import { classNames as cx } from '@thanksletter/utils';

import { useComposerContext } from '../../model/composer-context';
import { MAX_PHOTOS } from '../../model/use-photos';
import styles from '../write-page.module.scss';
import { PhotoAddButton } from './photo-add-button';
import { PhotoError } from './photo-error';
import { PhotoGrid } from './photo-grid';

export function PhotoQuestion() {
  const { photos } = useComposerContext();
  const count = photos.photos.length;

  return (
    <div className={cx(styles.question, styles.photoQuestion)}>
      <div className={cx(styles.questionRow, styles.photoRow)}>
        <p className={styles.questionLabel}>
          사진{' '}
          <span className={styles.questionLabelSub}>
            {count ? `${count} / ${MAX_PHOTOS}장` : `선택 · 최대 ${MAX_PHOTOS}장`}
          </span>
        </p>
        <PhotoAddButton disabled={count >= MAX_PHOTOS} onFiles={photos.addFiles} />
      </div>
      <PhotoGrid photos={photos.photos} onRemove={photos.remove} />
      <PhotoError message={photos.error} />
    </div>
  );
}
