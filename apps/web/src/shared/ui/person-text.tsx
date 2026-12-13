import styles from './person-text.module.scss';

type PersonTextProps = { name: string; sub: string; nameClassName: string };

export function PersonText({ name, sub, nameClassName }: PersonTextProps) {
  return (
    <span className={styles.paperPerson}>
      <span className={nameClassName}>{name}</span>
      <span className={styles.paperPersonSub} hidden={!sub}>
        {sub}
      </span>
    </span>
  );
}
