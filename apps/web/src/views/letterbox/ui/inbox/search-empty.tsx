import { emptyText } from '../../model/letterbox';
import styles from '../letterbox.module.scss';

type SearchEmptyProps = { visible: boolean; query: string };

export function SearchEmpty({ visible, query }: SearchEmptyProps) {
  return (
    <p className={styles.inboxSearchEmpty} role="status" hidden={!visible}>
      {visible ? emptyText(query) : ''}
    </p>
  );
}
