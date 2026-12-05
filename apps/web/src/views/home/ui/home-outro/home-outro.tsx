import styles from '../home-page.module.scss';
import { SkyDecor } from '../sky-decor/sky-decor';
import { Envelope } from './envelope';
import { OutroCopy } from './outro-copy';

export function HomeOutro() {
  return (
    <section className={styles.outro}>
      <SkyDecor orbs={['right', 'left']} clouds={['b', 'c']} />
      <div className={styles.outroInner}>
        <OutroCopy />
        <Envelope />
      </div>
    </section>
  );
}
