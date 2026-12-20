import { buttonClass, LockIcon, PersonAvatar, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import { isSignedIn } from '@/entities/user';
import { routes } from '@/shared/config/routes';

import { gateText } from '../../model/paper-texts';
import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { GateDraft } from './gate-draft';
import { GateJoinForm } from './gate-join-form';
import { GateLoginLink } from './gate-login-link';
import { GateRetryButton } from './gate-retry-button';
import { GateTitle } from './gate-title';

export function PaperGate() {
  const { navigation } = useRollingContext();
  const { gate } = navigation;
  const text = gate ? gateText(gate) : null;
  const signedIn = gate !== null && isSignedIn();
  const closed = gate?.kind === 'invalid' || gate?.kind === 'removed';
  const joining = gate?.kind === 'join';
  return (
    <section className={styles.paperGate} data-state={gate?.kind ?? 'login'} hidden={!gate}>
      <div className={styles.paperGateCard}>
        <PersonAvatar
          name={gate?.owner?.name ?? '민'}
          tone={gate?.owner?.tone ?? 4}
          className={styles.paperGateAvatar}
        />
        <span className={cx(ui.stateMark, styles.paperGateLock)} aria-hidden="true">
          <LockIcon />
        </span>
        <GateTitle lead={text?.lead ?? ''} tail={text?.tail ?? null} />
        <p className={styles.paperGateBody}>{text?.body}</p>
        {gate?.draft && <GateDraft text={gate.draft} />}
        <GateLoginLink hidden={joining} />
        <GateJoinForm />
        {gate?.kind === 'failed' && <GateRetryButton />}
        {closed && !signedIn && (
          <Link className={buttonClass({ variant: 'kakao', block: true })} href={routes.login}>
            카카오로 로그인하기
          </Link>
        )}
        {closed && signedIn && (
          <Link className={buttonClass({ block: true })} href={routes.rolling}>
            내 롤링 페이퍼 목록 보기
          </Link>
        )}
        {!closed && (
          <Link className={buttonClass({ variant: 'ghost', block: true })} href={routes.home}>
            Thanks Letter 둘러보기
          </Link>
        )}
      </div>
    </section>
  );
}
