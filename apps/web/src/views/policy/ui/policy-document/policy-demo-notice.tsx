import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../policy-page.module.scss';

export function PolicyDemoNotice() {
  return (
    <p className={cx(ui.notice, styles.policyDemo)}>
      데모용 문서예요. 실제 서비스를 시작할 때 법률 검토를 거쳐 확정해요.
    </p>
  );
}
