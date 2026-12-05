import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { DoneContent } from '../../model/done-content';
import styles from '../auth.module.scss';
import { AuthView } from '../auth-view/auth-view';
import { StepHeading } from '../auth-view/step-heading';
import { DoneActions } from './done-actions';
import { DoneTitle } from './done-title';
import { WelcomeSteps } from './welcome-steps';
import { WelcomeVisual } from './welcome-visual';

type DoneStepProps = { done: DoneContent };

export function DoneStep({ done }: DoneStepProps) {
  return (
    <AuthView
      view="done"
      className={styles.welcome}
      actions={<DoneActions welcome={done.welcome} />}
    >
      <WelcomeVisual />
      <span className={cx(ui.eyebrow, styles.eyebrow)}>
        {done.welcome ? '가입 완료' : '불러오기 완료'}
      </span>
      <StepHeading title={<DoneTitle done={done} />} sub={done.sub} />
      <WelcomeSteps hidden={!done.welcome} />
    </AuthView>
  );
}
