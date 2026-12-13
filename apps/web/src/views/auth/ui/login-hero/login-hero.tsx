import styles from '../login.module.scss';
import { KakaoStartButton } from './kakao-start-button';
import { LoginCardStack } from './login-card-stack';
import { LoginIntro } from './login-intro';

type LoginHeroProps = { onStart: () => void };

export function LoginHero({ onStart }: LoginHeroProps) {
  return (
    <div className={styles.login}>
      <LoginCardStack />
      <LoginIntro />
      <KakaoStartButton onStart={onStart} />
    </div>
  );
}
