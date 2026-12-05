import { StartWritingButton } from '@/features/start-writing';

import styles from '../home-page.module.scss';

export function OutroCopy() {
  return (
    <div className={styles.outroCopy}>
      <h2 className={styles.outroTitle}>
        말하지 않으면,
        <br />
        마음은 전해지지 않아요.
      </h2>
      <p className={styles.outroLead}>지금, 고마운 마음을 전해 볼까요?</p>
      <StartWritingButton className={styles.pill}>시작하기</StartWritingButton>
    </div>
  );
}
