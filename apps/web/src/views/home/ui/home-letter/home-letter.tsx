import { classNames as cx } from '@thanksletter/utils';

import { scenes } from '../../model/scenes';
import styles from '../home-page.module.scss';
import { SectionHead } from '../section-head';
import { SceneItem } from './scene-item';

export function HomeLetter() {
  return (
    <section className={cx(styles.section, styles.sectionSoft, styles.letter)}>
      <div className={styles.inner}>
        <SectionHead
          label="Letter"
          title="말로는 어색했던 진심을 글로 전해 봐요"
          lead="짧은 편지 한 통이, 누군가의 하루를 따뜻하게 해요."
        />
        <ol className={styles.scenes}>
          {scenes.map((scene, index) => (
            <SceneItem key={scene.title} scene={scene} linked={index < scenes.length - 1} />
          ))}
        </ol>
      </div>
    </section>
  );
}
