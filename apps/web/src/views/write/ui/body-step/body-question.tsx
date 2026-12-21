'use client';

import { useCallback } from 'react';

import { clampField, textLength } from '@/shared/lib/text-limit';
import { useAutoGrow } from '@/shared/lib/use-auto-grow';
import { useTextLimit } from '@/shared/lib/use-text-limit';

import { useComposerContext } from '../../model/composer-context';
import { BODY_LIMIT } from '../../model/text-limit';
import styles from '../write-page.module.scss';
import { BodyCount } from './body-count';

export function BodyQuestion() {
  const { chosen, body, changeBody } = useComposerContext();
  const bindLimit = useTextLimit(BODY_LIMIT);
  const bindGrow = useAutoGrow(body);
  const bindField = useCallback(
    (field: HTMLTextAreaElement | null) => {
      bindLimit(field);
      bindGrow(field);
    },
    [bindLimit, bindGrow],
  );

  return (
    <div className={styles.question}>
      <label className={styles.questionTitle} htmlFor="letter-body">
        {chosen ? `${chosen.name}에게 어떤 점이 고마웠나요?` : '어떤 점이 고마웠나요?'}
      </label>
      <div>
        <textarea
          className={styles.bodyControl}
          ref={bindField}
          id="letter-body"
          placeholder="그날 어떤 일이 고마웠는지 적어 보세요"
          value={body}
          onChange={(event) => {
            const composing = (event.nativeEvent as InputEvent).isComposing;
            changeBody(composing ? event.target.value : clampField(event.target, BODY_LIMIT));
          }}
          onCompositionEnd={(event) => changeBody(clampField(event.currentTarget, BODY_LIMIT))}
        />
        <BodyCount length={textLength(body)} />
      </div>
    </div>
  );
}
