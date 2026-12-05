import { Button } from '@thanksletter/ui';

import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';

export function PaperCoach() {
  const { state, closeCoach } = useRollingContext();
  return (
    <div
      className={styles.paperCoach}
      data-ref="coach"
      hidden={!state.coach}
      onPointerUp={(event) => {
        if (event.target === event.currentTarget) closeCoach();
      }}
    >
      <div className={styles.paperCoachCard} role="dialog" aria-labelledby="coach-title">
        <p className={styles.paperCoachTitle} id="coach-title">
          빈 곳을 두 번 눌러
          <br />
          포스트잇을 붙여 보세요
        </p>
        <p className={styles.paperCoachBody}>원하는 만큼 붙일 수 있어요.</p>
        <Button className={styles.paperCoachClose} size="small" onClick={closeCoach}>
          알겠어요
        </Button>
      </div>
    </div>
  );
}
