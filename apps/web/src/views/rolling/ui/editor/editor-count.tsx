import { TEXT_LIMIT } from '../../model/constants';
import styles from '../rolling.module.scss';

type EditorCountProps = { count: number };

export function EditorCount({ count }: EditorCountProps) {
  return (
    <span className={styles.paperEditorCount}>
      <span>{count}</span>/{TEXT_LIMIT}
    </span>
  );
}
