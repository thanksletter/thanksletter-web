'use client';

import { useComposerContext } from '../../model/composer-context';
import { bodyMaxLength, clampBody, textLength } from '../../model/text-limit';
import styles from '../write-page.module.scss';
import { BodyCount } from './body-count';

export function BodyQuestion() {
  const { chosen, body, changeBody } = useComposerContext();

  return (
    <div className={styles.question}>
      <label className={styles.questionTitle} htmlFor="letter-body">
        {chosen ? `${chosen.name}에게 어떤 점이 고마웠나요?` : '어떤 점이 고마웠나요?'}
      </label>
      <div>
        <textarea
          className={styles.bodyControl}
          id="letter-body"
          maxLength={bodyMaxLength(body)}
          placeholder="그날 어떤 일이 고마웠는지 적어 보세요"
          value={body}
          onChange={(event) => {
            const { value, selectionEnd } = event.target;
            const composing = (event.nativeEvent as InputEvent).isComposing;
            changeBody(composing ? value : clampBody(value, selectionEnd));
          }}
        />
        <BodyCount length={textLength(body)} />
      </div>
    </div>
  );
}
