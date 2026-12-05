import styles from '../write-page.module.scss';

type PreviewPhotosProps = { urls: string[] };

export function PreviewPhotos({ urls }: PreviewPhotosProps) {
  return (
    <div
      className={styles.previewPhotos}
      hidden={urls.length === 0}
      data-count={String(urls.length)}
    >
      {urls.map((url, index) => (
        <img key={`${index}-${url.slice(-16)}`} className={styles.previewPhoto} alt="" src={url} />
      ))}
    </div>
  );
}
