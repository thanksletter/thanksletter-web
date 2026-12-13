import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

type LetterPhotoProps = { src: string; className: string };

export function LetterPhoto({ src, className }: LetterPhotoProps) {
  return <img className={cx(ui.letterPhoto, className)} src={src} alt="편지에 담긴 사진" />;
}
