import styles from '../write-page.module.scss';
import { PreviewPhotos } from './preview-photos';

const BODY_PLACEHOLDER = '고마웠던 일을 적으면 여기에 보여요.';

type PreviewLetterProps = { to?: string; body: string; sign: string; photos: string[] };

export function PreviewLetter({ to, body, sign, photos }: PreviewLetterProps) {
  const filled = body.trim() !== '';

  return (
    <article className={styles.previewLetter}>
      <p className={styles.previewDate}>2026년 12월 24일</p>
      <p className={styles.previewTo} data-empty={to ? undefined : ''}>
        {to ? `${to}에게` : '받는 사람에게'}
      </p>
      <p className={styles.previewBody} data-empty={filled ? undefined : ''}>
        {filled ? body : BODY_PLACEHOLDER}
      </p>
      <PreviewPhotos urls={photos} />
      <p className={styles.previewSign}>{`${sign} 드림`}</p>
    </article>
  );
}
