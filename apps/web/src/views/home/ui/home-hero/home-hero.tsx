import styles from '../home-page.module.scss';
import { SkyDecor } from '../sky-decor/sky-decor';
import { HeroActions } from './hero-actions';
import { HeroBody } from './hero-body';

export function HomeHero() {
  return (
    <section className={styles.hero}>
      <SkyDecor orbs={['left', 'right']} clouds={['a', 'b', 'c']} />
      <div className={styles.heroInner}>
        <h1 className={styles.heroTitle}>Thanks Letter</h1>
        <p className={styles.heroLead}>고마운 마음을, 늦지 않게 전해요</p>
        <img
          className={styles.heroPlane}
          src="/images/mascot/plane-fly-white.svg"
          alt=""
          width={740}
          height={256}
        />
        <HeroBody />
        <HeroActions />
      </div>
    </section>
  );
}
