import styles from './home-page.module.scss';

export function HomePage() {
  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Thanks Letter</h1>
      <p className={styles.description}>늦기 전에 고마운 마음을 전해 보세요.</p>
    </main>
  );
}
