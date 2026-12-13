import { classNames as cx } from '@thanksletter/utils';

import { notelets } from '../../model/notelets';
import styles from '../home-page.module.scss';
import { NoteletItem } from './notelet-item';

export function HomeInsight() {
  return (
    <section className={cx(styles.section, styles.sectionSoft, styles.insight)}>
      <div className={cx(styles.inner, styles.insightInner)}>
        <p className={styles.label}>Express</p>
        <p className={styles.insightQuote}>
          큰 고마움이 아니어도 괜찮아요.
          <br />
          늦지 않으면 돼요.
        </p>
        <p className={styles.lead}>사소한 말에도, 진심은 전해져요.</p>
        <ul className={styles.notelets} aria-hidden="true">
          {notelets.map((notelet) => (
            <NoteletItem key={notelet.to} notelet={notelet} />
          ))}
        </ul>
      </div>
    </section>
  );
}
