import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { SiteHeader } from '@/widgets/app-shell';
import { SiteFooter } from '@/widgets/site-footer';

import { AboutColor } from './about-color/about-color';
import { AboutCta } from './about-cta/about-cta';
import { AboutDesign } from './about-design/about-design';
import { AboutHard } from './about-hard/about-hard';
import { AboutHero } from './about-hero/about-hero';
import { AboutChange } from './about-making/about-change';
import { AboutDetail } from './about-making/about-detail';
import { AboutMaking } from './about-making/about-making';
import { AboutPlan } from './about-making/about-plan';
import styles from './about-page.module.scss';
import { AboutPlane } from './about-plane/about-plane';
import { AboutPromo } from './about-promo/about-promo';
import { AboutStart } from './about-start/about-start';
import { TmiNote } from './about-tmi/tmi-note';
import { AboutToc } from './about-toc/about-toc';
import { TocObserver } from './about-toc/toc-observer';

export function AboutPage() {
  return (
    <div className={cx(ui.app, ui.aboutApp, styles.aboutApp)}>
      <SiteHeader />
      <main id="main" className={styles.about}>
        <AboutToc />
        <AboutHero />
        <AboutStart />
        <AboutColor />
        <AboutPlane />
        <TmiNote tone="mint">
          캐릭터 이름은 아직 정하지 않았어요. 작업 파일에서는 '슝' 하고 날아간다는 뜻으로 "슝이"라고
          부르고 있어요.
        </TmiNote>
        <AboutDesign />
        <AboutMaking />
        <AboutPlan />
        <TmiNote tone="pink">
          롤링 페이퍼 종이는 가로 20,000px, 세로 14,000px로 넉넉하게 만들어서, 포스트잇을 많이
          붙여도 공간이 부족하지 않아요. 배경은 무늬 4가지(점, 모눈, 줄노트, 민무늬)와 색 10가지를
          조합해 선택할 수 있고, 기본값은 하늘색 점무늬예요.
        </TmiNote>
        <AboutChange />
        <TmiNote tone="cream">
          "짧은 편지 한 통이 하루를 오래 데워요"라는 문구가 있었는데, 하루 만에 "따뜻하게 해요"로
          수정했어요. '데운다'는 표현이 다소 어색했기 때문이에요.
        </TmiNote>
        <AboutDetail />
        <AboutHard />
        <AboutPromo />
        <AboutCta />
      </main>
      <SiteFooter className={styles.aboutFooter} />
      <TocObserver />
    </div>
  );
}
