'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { useComposerContext } from '../../model/composer-context';
import styles from '../write-page.module.scss';
import { PreviewLetter } from './preview-letter';
import { PreviewSender } from './preview-sender';

export function LetterPreview() {
  const { userName, chosen, body, sign, photos, closePreview } = useComposerContext();

  return (
    <aside className={styles.composerLetter} aria-label="받는 사람에게 보일 화면">
      <div className={styles.previewPhone}>
        <div className={styles.previewScreen}>
          <p className={styles.previewBrand}>
            <span className={ui.brand}>
              Thanks<span className={ui.dot}>.</span>
            </span>
          </p>
          <PreviewSender name={userName} />
          <PreviewLetter to={chosen?.name} body={body} sign={sign.current} photos={photos.urls} />
        </div>
      </div>
      <p className={styles.composerLetterMeta}>받는 사람에게 이렇게 보여요</p>
      <button
        className={cx(ui.btn, ui.medium, styles.composerPreviewClose)}
        type="button"
        onClick={closePreview}
      >
        닫기
      </button>
    </aside>
  );
}
