import { MailWideIcon, NoteIcon } from '@thanksletter/ui';

import { routes } from '@/shared/config/routes';

import styles from '../auth.module.scss';
import { WelcomeCard } from './welcome-card';

export function WelcomeSteps() {
  return (
    <div className={styles.welcomeGroup}>
      <p className={styles.welcomeLabel}>시작하기</p>
      <WelcomeCard
        href={routes.write}
        tone="1"
        icon={<MailWideIcon className={styles.icon} />}
        title="고마운 사람에게 편지 쓰기"
        desc="편지 링크를 공유해 마음을 전할 수 있어요"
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
