import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../rolling.module.scss';

type NoteDetailLinksProps = {
  hidden: boolean;
  canBlock: boolean;
  onReport: () => void;
  onBlock: () => void;
};

export function NoteDetailLinks({ hidden, canBlock, onReport, onBlock }: NoteDetailLinksProps) {
  const linkClass = cx(ui.link, styles.paperLink);
  return (
    <p className={styles.paperDetailLinks} hidden={hidden}>
      <button className={linkClass} type="button" onClick={onReport}>
        신고하기
      </button>
      <span aria-hidden="true" hidden={!canBlock}>
        ·
      </span>
      <button className={linkClass} type="button" hidden={!canBlock} onClick={onBlock}>
        작성자 차단
      </button>
    </p>
  );
}
