import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { Photo } from '../../model/types';
import styles from '../write-page.module.scss';
import { PhotoSlot } from './photo-slot';

type PhotoGridProps = { photos: Photo[]; onRemove: (id: number) => void };

export function PhotoGrid({ photos, onRemove }: PhotoGridProps) {
  return (
    <div className={cx(ui.photoGrid, styles.composerPhotos)} hidden={photos.length === 0}>
      {photos.map((photo) => (
        <PhotoSlot key={photo.id} photo={photo} onRemove={() => onRemove(photo.id)} />
      ))}
    </div>
  );
}
