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
      <div className={styles.paperCoachGuide} role="dialog" aria-labelledby="coach-title">
        <div className={styles.paperCoachDemo} aria-hidden="true">
          <span className={styles.paperCoachNote} />
          <span className={styles.paperCoachRipple} />
          <span className={styles.paperCoachRippleLate} />
          <span className={styles.paperCoachFinger} />
        </div>
        <p className={styles.paperCoachTitle} id="coach-title">
          빈 곳을 <span className={styles.paperCoachTouch}>두 번 톡톡 눌러</span>
          <span className={styles.paperCoachMouse}>더블클릭해</span>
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
