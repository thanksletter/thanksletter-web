import { picks } from '../../model/picks';
import styles from '../home-page.module.scss';
import { PickItem } from './pick-item';

export function PickScreen() {
  return (
    <>
      <p className={styles.screenTitle}>받는 사람</p>
      <span className={styles.screenSearch}>이름이나 번호로 찾기</span>
      <ul className={styles.pickList}>
        {picks.map((pick) => (
          <PickItem key={pick.name} pick={pick} />
        ))}
      </ul>
      <span className={styles.screenBtn}>다음</span>
    </>
  );
}
