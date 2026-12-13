import { MailWideIcon, NoteIcon } from '@thanksletter/ui';

import { routes } from '@/shared/config/routes';

import styles from '../auth.module.scss';
import { WelcomeCard } from './welcome-card';

type WelcomeStepsProps = { hidden: boolean };

export function WelcomeSteps({ hidden }: WelcomeStepsProps) {
  return (
    <div className={styles.welcomeGroup} hidden={hidden}>
      <p className={styles.welcomeLabel}>시작하기</p>
      <WelcomeCard
        href={routes.write}
        tone="1"
        icon={<MailWideIcon className={styles.icon} />}
        title="고마운 사람에게 편지 쓰기"
        desc="원하면 문자로 편지 링크를 보낼 수 있어요"
      />
      <WelcomeCard
        href={`${routes.rolling}?of=mine`}
        tone="5"
        icon={<NoteIcon className={styles.icon} />}
        title="내 롤링 페이퍼 열기"
        desc="링크를 공유하면 포스트잇을 받을 수 있어요"
      />
    </div>
  );
}
