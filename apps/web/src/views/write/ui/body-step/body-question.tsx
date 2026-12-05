'use client';

import { useComposerContext } from '../../model/composer-context';
import styles from '../write-page.module.scss';
import { BodyCount } from './body-count';

export function BodyQuestion() {
  const { chosen, body, changeBody } = useComposerContext();

  return (
    <div className={styles.question} data-part="body">
      <label className={styles.questionTitle} htmlFor="letter-body">
        {chosen ? `${chosen.name}에게 어떤 점이 고마웠나요?` : '어떤 점이 고마웠나요?'}
      </label>
      <div className={styles.bodyBox}>
        <textarea
          className={styles.bodyControl}
          id="letter-body"
          maxLength={1000}
          placeholder="그날 어떤 일이 고마웠는지 적어 보세요"
          value={body}
          onChange={(event) => changeBody(event.target.value)}
        />
        <BodyCount length={body.length} />
      </div>
    </div>
  );
}
