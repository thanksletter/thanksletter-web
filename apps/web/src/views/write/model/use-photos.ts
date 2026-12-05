import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { shrinkImage } from './shrink-image';
import type { Photo } from './types';

export const MAX_PHOTOS = 3;
const MAX_BYTES = 10 * 1024 * 1024;
const UPLOAD_DELAY = 900;

const SIZE_ERROR = '10MB 이하의 사진 파일만 첨부할 수 있어요.';

export function usePhotos(initial: string[], onChange: () => void) {
  const [photos, setPhotos] = useState<Photo[]>(() =>
    initial.map((url, index) => ({ id: index + 1, url, status: 'done' })),
  );
  const [error, setError] = useState('');
  const listRef = useRef(photos);
  const nextId = useRef(initial.length + 1);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const destroyed = useRef(false);
  const changeRef = useRef(onChange);

  useLayoutEffect(() => {
    changeRef.current = onChange;
  });

  useEffect(() => {
    const pending = timers.current;
    destroyed.current = false;
    return () => {
      destroyed.current = true;
      pending.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  const commit = useCallback((next: Photo[]) => {
    listRef.current = next;
    setPhotos(next);
  }, []);

  const alive = (id: number) =>
    !destroyed.current && listRef.current.some((photo) => photo.id === id);

  const update = (id: number, patch: Partial<Photo>) =>
    commit(listRef.current.map((photo) => (photo.id === id ? { ...photo, ...patch } : photo)));

  function upload(id: number, file: File) {
    shrinkImage(file)
      .then((url) => {
        if (!alive(id)) return;
        update(id, { url });
        const timer = setTimeout(() => {
          timers.current.delete(timer);
          if (!alive(id)) return;
          update(id, { status: 'done' });
          changeRef.current();
        }, UPLOAD_DELAY);
        timers.current.add(timer);
      })
      .catch(() => {
        if (!alive(id)) return;
        update(id, { status: 'failed' });
        setError('사진을 읽지 못했어요. 다른 사진을 선택해 주세요.');
        changeRef.current();
      });
  }

  function addFiles(files: File[]) {
    setError('');
    const room = MAX_PHOTOS - listRef.current.length;
    if (files.length > room) setError(`사진은 최대 ${MAX_PHOTOS}장까지 첨부할 수 있어요.`);
    const added = files.slice(0, room).map((file) => {
      const valid = file.size <= MAX_BYTES && file.type.startsWith('image/');
      if (!valid) setError(SIZE_ERROR);
      const photo: Photo = { id: nextId.current++, url: '', status: valid ? 'loading' : 'failed' };
      return { photo, file, valid };
    });
    commit([...listRef.current, ...added.map((item) => item.photo)]);
    added.filter((item) => item.valid).forEach((item) => upload(item.photo.id, item.file));
    changeRef.current();
  }

  function remove(id: number) {
    commit(listRef.current.filter((photo) => photo.id !== id));
    setError('');
    changeRef.current();
  }

  const restore = (urls: string[]) =>
    commit(urls.map((url) => ({ id: nextId.current++, url, status: 'done' as const })));

  const urls = photos.filter((photo) => photo.status === 'done').map((photo) => photo.url);
  const busy = photos.some((photo) => photo.status === 'loading');

  return { photos, error, urls, busy, addFiles, remove, restore };
}

export type Photos = ReturnType<typeof usePhotos>;
