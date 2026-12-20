import styles from '../letterbox.module.scss';

type SearchEmptyProps = { visible: boolean; text: string };

export function SearchEmpty({ visible, text }: SearchEmptyProps) {
  return (
    <p className={styles.inboxSearchEmpty} role="status" hidden={!visible}>
      {visible ? text : ''}
    </p>
  );
}
