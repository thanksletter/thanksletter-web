import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../auth.module.scss';
import { AuthView } from '../auth-view/auth-view';
import { StepHeading } from '../auth-view/step-heading';
import { WelcomeActions } from './welcome-actions';
import { WelcomeSteps } from './welcome-steps';
import { WelcomeVisual } from './welcome-visual';

type WelcomeStepProps = { name: string };

export function WelcomeStep({ name }: WelcomeStepProps) {
  return (
    <AuthView className={styles.welcome} actions={<WelcomeActions />}>
      <WelcomeVisual />
      <span className={cx(ui.eyebrow, styles.eyebrow)}>가입 완료</span>
      <StepHeading
        title={
          <>
            {name} 님,
            <br />
            가입을 환영해요
          </>
        }
        sub="이렇게 시작해 보세요."
      />
      <WelcomeSteps />
    </AuthView>
  );
}
