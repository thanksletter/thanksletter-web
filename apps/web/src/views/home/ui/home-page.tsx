import { RevealObserver } from '@/shared/ui/reveal-observer';
import { SiteHeader, SkipLink } from '@/widgets/app-shell';
import { SiteFooter } from '@/widgets/site-footer';

import { HomeHero } from './home-hero/home-hero';
import { HomeInsight } from './home-insight/home-insight';
import { HomeLetter } from './home-letter/home-letter';
import { HomeMoments } from './home-moments/home-moments';
import { HomeOutro } from './home-outro/home-outro';
import styles from './home-page.module.scss';
import { HomeRolling } from './home-rolling/home-rolling';
import { HomeWays } from './home-ways/home-ways';

export function HomePage() {
  return (
    <>
      <SkipLink />
      <SiteHeader showNotifications />
      <main id="main" className={styles.landing}>
        <HomeHero />
        <HomeMoments />
        <HomeInsight />
        <HomeWays />
        <HomeLetter />
        <HomeRolling />
        <HomeOutro />
      </main>
      <SiteFooter />
      <RevealObserver />
    </>
  );
}
