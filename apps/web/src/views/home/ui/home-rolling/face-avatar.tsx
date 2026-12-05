import { classNames as cx } from '@thanksletter/utils';

import type { Face } from '../../model/faces';
import styles from '../home-page.module.scss';
import { toneClass } from '../tone-class';

type FaceAvatarProps = {
  face: Face;
};

export function FaceAvatar({ face }: FaceAvatarProps) {
  return <span className={cx(styles.face, toneClass[face.tone])}>{face.initial}</span>;
}
