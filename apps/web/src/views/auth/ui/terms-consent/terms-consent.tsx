import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { routes, SIGN_UP_REFERRER } from '@/shared/config/routes';

import loginStyles from '../login.module.scss';
import { ConsentItem } from './consent-item';
import styles from './terms-consent.module.scss';

type TermsConsentProps = { onAgree: () => void; onClose: () => void };

const ITEMS = [
  { href: `${routes.terms}?from=${SIGN_UP_REFERRER}`, label: '서비스 이용약관' },
  { href: `${routes.privacy}?from=${SIGN_UP_REFERRER}`, label: '개인정보 수집·이용 동의' },
];

export function TermsConsent({ onAgree, onClose }: TermsConsentProps) {
  return (
    <div className={cx(ui.dock, loginStyles.dock, loginStyles.loginDock)}>
      <ul className={styles.consentList}>
        {ITEMS.map((item) => (
          <ConsentItem key={item.label} href={item.href} label={item.label} />
        ))}
      </ul>
      <button
        className={cx(ui.btn, loginStyles.btn, ui.block, ui.primary)}
        type="button"
        onClick={onAgree}
      >
        동의하고 시작하기
      </button>
      <button className={styles.consentClose} type="button" onClick={onClose}>
        동의하지 않고 나가기
      </button>
    </div>
  );
}
