import { KakaoMarkIcon } from '@thanksletter/ui';

import styles from './kakao-sheet.module.scss';

export function KakaoBrand() {
  return (
    <p className={styles.kakaoBrand}>
      <KakaoMarkIcon className={styles.kakaoBrandMark} />
      kakao
    </p>
  );
}
