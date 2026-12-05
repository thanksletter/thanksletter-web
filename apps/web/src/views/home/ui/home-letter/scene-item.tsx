import { classNames as cx } from '@thanksletter/utils';

import type { Scene } from '../../model/scenes';
import styles from '../home-page.module.scss';
import { Lines } from '../lines';
import { ScenePhone } from './scene-phone';

type SceneItemProps = {
  scene: Scene;
  linked: boolean;
};

export function SceneItem({ scene, linked }: SceneItemProps) {
  return (
    <li className={cx(styles.scene, styles.reveal)} data-reveal>
      {linked && <span className={styles.sceneLink} aria-hidden="true" />}
      <ScenePhone screen={scene.screen} />
      <h3 className={styles.sceneTitle}>{scene.title}</h3>
      <p className={styles.sceneBody}>
        <Lines lines={scene.body} />
      </p>
    </li>
  );
}
