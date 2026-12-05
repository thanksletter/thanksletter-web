import { SmsIcon, ui } from '@thanksletter/ui';

import { DEMO_CODE } from '../../model/verify-config';
import styles from '../auth.module.scss';

export function SmsPreview() {
  return (
    <div className={styles.authSms}>
      <p className={styles.authSmsHead}>
        <SmsIcon />
        문자 <small className={styles.authSmsTime}>지금</small>
      </p>
      <div className={ui.sms}>
        [Thanks Letter] 인증번호<b className={styles.authSmsCode}>{DEMO_CODE}</b>3분 안에 입력해
        주세요.
      </div>
    </div>
  );
}
