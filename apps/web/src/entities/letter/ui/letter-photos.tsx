import { LetterPhoto } from './letter-photo';

type LetterPhotosProps = { photos: string[]; className: string; photoClassName: string };

export function LetterPhotos({ photos, className, photoClassName }: LetterPhotosProps) {
  return (
    <div className={className} hidden={photos.length === 0} data-count={photos.length}>
      {photos.map((url, index) => (
        <LetterPhoto key={`${index}-${url}`} src={url} className={photoClassName} />
      ))}
    </div>
  );
}
