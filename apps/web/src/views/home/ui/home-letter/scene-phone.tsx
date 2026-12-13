import type { ComponentType } from 'react';

import type { SceneScreen } from '../../model/scenes';
import styles from '../home-page.module.scss';
import { LetterScreen } from '../phone/letter-screen';
import { Phone } from '../phone/phone';
import { LockScreen } from './lock-screen';
import { PickScreen } from './pick-screen';
import { ReadScreen } from './read-screen';

const screenClass: Record<SceneScreen, string | undefined> = {
  pick: undefined,
  letter: undefined,
  lock: styles.screenLock,
  read: styles.screenRead,
};

const screens: Record<SceneScreen, ComponentType> = {
  pick: PickScreen,
  letter: LetterScreen,
  lock: LockScreen,
  read: ReadScreen,
};

type ScenePhoneProps = {
  screen: SceneScreen;
};

export function ScenePhone({ screen }: ScenePhoneProps) {
  const Screen = screens[screen];
  return (
    <Phone small screenClassName={screenClass[screen]}>
      <Screen />
    </Phone>
  );
}
