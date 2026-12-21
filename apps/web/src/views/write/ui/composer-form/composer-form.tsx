'use client';

import { useComposerContext } from '../../model/composer-context';
import { BodyStep } from '../body-step/body-step';
import { RecipientStep } from '../recipient-step/recipient-step';
import styles from '../write-page.module.scss';
import { ComposerProgress } from './composer-progress';

export function ComposerForm() {
  const { step, preview } = useComposerContext();

  return (
    <section className={styles.composerForm} inert={preview}>
      <ComposerProgress percent={step === 'body' ? 50 : 100} />
      {step === 'body' ? <BodyStep /> : <RecipientStep />}
    </section>
  );
}
