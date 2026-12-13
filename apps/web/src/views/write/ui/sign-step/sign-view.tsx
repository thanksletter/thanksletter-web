import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../write-page.module.scss';

type SignViewProps = { hidden: boolean; sign: string; onEdit: () => void };

export function SignView({ hidden, sign, onEdit }: SignViewProps) {
  return (
    <p className={styles.signValue} hidden={hidden}>
      <span>{`${sign} 드림`}</span>
      <button className={cx(ui.link, ui.accent)} type="button" onClick={onEdit}>
        수정하기
      </button>
    </p>
  );
}
