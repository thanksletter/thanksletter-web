import styles from '../login.module.scss';
import { LoginFeedItem } from './login-feed-item';

const FEED = [
  { who: '지민 → 채원', line: '봄에 이사할 때 퇴근하고 바로 와서 짐 같이 싸 줘서 고마워.' },
  { who: '엄마 → 딸', line: '올해도 바쁜데 주말마다 전화해 줘서 고마워.' },
  { who: '도윤 팀장 → 채원', line: '늦게까지 같이 고민해 줘서 고마워요.' },
];

export function LoginFeed() {
  return (
    <ul className={styles.loginFeed} aria-label="오가는 편지 예시">
      {FEED.map((item) => (
        <LoginFeedItem key={item.who} who={item.who} line={item.line} />
      ))}
    </ul>
  );
}
