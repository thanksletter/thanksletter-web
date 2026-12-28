import styles from '../login.module.scss';
import { LoginActions } from './login-actions';
import { LoginCardStack } from './login-card-stack';
import { LoginIntro } from './login-intro';

type LoginHeroProps = { onStartKakao: () => void; onStartGoogle: () => void };

export function LoginHero({ onStartKakao, onStartGoogle }: LoginHeroProps) {
  return (
    <div className={styles.login}>
      <LoginCardStack />
      <LoginIntro />
      <LoginActions onStartKakao={onStartKakao} onStartGoogle={onStartGoogle} />
    </div>
  );
}
