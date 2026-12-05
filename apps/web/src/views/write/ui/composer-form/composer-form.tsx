import { BodyQuestion } from '../body-step/body-question';
import { ComposerActions } from '../composer-actions/composer-actions';
import { PhotoQuestion } from '../photo-step/photo-question';
import { RecipientQuestion } from '../recipient-step/recipient-question';
import { SignQuestion } from '../sign-step/sign-question';
import styles from '../write-page.module.scss';
import { ComposerProgress } from './composer-progress';

export function ComposerForm() {
  return (
    <section className={styles.composerForm}>
      <ComposerProgress />
      <RecipientQuestion />
      <BodyQuestion />
      <SignQuestion />
      <PhotoQuestion />
      <ComposerActions />
    </section>
  );
}
