'use client';

import { useState } from 'react';

import { photoButtonClass, PhotoViewer } from '@/shared/ui/photo-viewer';

import { LetterPhoto } from './letter-photo';

type LetterPhotosProps = { photos: string[]; className: string; photoClassName: string };

export function LetterPhotos({ photos, className, photoClassName }: LetterPhotosProps) {
  const [viewing, setViewing] = useState<number | null>(null);
  return (
    <div className={className} hidden={photos.length === 0} data-count={photos.length}>
      {photos.map((url, index) => (
        <button
          key={`${index}-${url}`}
          type="button"
          className={photoButtonClass}
          aria-label={`사진 ${index + 1} 크게 보기`}
          onClick={() => setViewing(index)}
        >
          <LetterPhoto src={url} className={photoClassName} />
        </button>
      ))}
      <PhotoViewer
        photos={photos}
        index={viewing}
        onMove={setViewing}
        onClose={() => setViewing(null)}
      />
    </div>
  );
}
