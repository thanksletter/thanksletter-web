import styles from '../home-page.module.scss';

export function CheckIcon() {
  return (
    <svg className={styles.check} width="22" height="22" aria-hidden="true">
      <use href="/icons/moments.svg#check" />
    </svg>
  );
}
