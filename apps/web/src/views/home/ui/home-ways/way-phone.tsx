import type { WayScreen } from '../../model/ways';
import styles from '../home-page.module.scss';
import { LetterScreen } from '../phone/letter-screen';
import { Phone } from '../phone/phone';
import { RollingScreen } from './rolling-screen';

type WayPhoneProps = {
  screen: WayScreen;
};

export function WayPhone({ screen }: WayPhoneProps) {
  if (screen === 'rolling') {
    return (
      <Phone screenClassName={styles.screenRolling}>
        <RollingScreen />
      </Phone>
    );
  }
  return (
    <Phone>
      <LetterScreen />
    </Phone>
  );
}
