import { Button } from '@thanksletter/ui';

import { ownerOf } from '../../model/owner-of';
import { welcomeText } from '../../model/paper-texts';
import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';

export function PaperWelcome() {
  const { state, closeWelcome } = useRollingContext();
  const text = state.welcome ? welcomeText(ownerOf(state.stored), state.access.mine) : null;
  return (
    <div className={styles.paperWelcome} data-ref="welcome" hidden={!state.welcome}>
      <div className={styles.paperWelcomeNote} role="dialog" aria-labelledby="welcome-title">
        <span className={styles.paperWelcomeTape} aria-hidden="true" />
        <img
          className={styles.paperWelcomePlane}
          src="/images/mascot/plane-happy.svg"
          alt=""
          width="166"
          height="128"
        />
        <p className={styles.paperWelcomeTitle} id="welcome-title">
          {text?.title}
        </p>
        <p className={styles.paperWelcomeBody}>{text?.body}</p>
        <div className={styles.paperWelcomeFoot}>
          <span className={styles.paperWelcomeSign}>Thanks Letter</span>
          <Button size="small" onClick={closeWelcome}>
            확인
          </Button>
        </div>
      </div>
    </div>
  );
}
