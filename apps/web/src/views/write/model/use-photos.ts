import { useCallback, useEffect, useRef, useState } from 'react';

import { shrinkImage } from '@/shared/lib/shrink-image';

import type { Photo } from './types';

export const MAX_PHOTOS = 3;
const MAX_BYTES = 10 * 1024 * 1024;
const UPLOAD_DELAY = 900;

export const DUPLICATE_ERROR = '이미 첨부한 사진이에요. 다른 사진을 선택해 주세요.';
const SIZE_ERROR = '10MB 이하의 사진 파일만 첨부할 수 있어요.';

export function usePhotos(initial: string[]) {
  const [photos, setPhotos] = useState<Photo[]>(() =>
    [...new Set(initial)].map((url, index) => ({ id: index + 1, url, status: 'done' })),
  );
  const [error, setError] = useState('');
  const listRef = useRef(photos);
  const waiting = useRef<File[]>([]);
  const nextId = useRef(initial.length + 1);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const destroyed = useRef(false);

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
        const same = listRef.current.find((photo) => photo.url === url);
        if (same) {
          const later = Math.max(same.id, id);
          commit(listRef.current.filter((photo) => photo.id !== later));
          setError(DUPLICATE_ERROR);
          attach(waiting.current);
          if (later === id) return;
        }
        update(id, { url });
        const timer = setTimeout(() => {
          timers.current.delete(timer);
          if (!alive(id)) return;
          update(id, { status: 'done' });
        }, UPLOAD_DELAY);
        timers.current.add(timer);
      })
      .catch(() => {
        if (!alive(id)) return;
        update(id, { status: 'failed' });
        setError('사진을 읽지 못했어요. 다른 사진을 선택해 주세요.');
      });
  }

  function attach(files: File[]) {
    const room = MAX_PHOTOS - listRef.current.length;
    if (files.length > room) setError(`사진은 최대 ${MAX_PHOTOS}장까지 첨부할 수 있어요.`);
    waiting.current = files.slice(room);
    const added = files.slice(0, room).map((file) => {
      const valid = file.size <= MAX_BYTES && file.type.startsWith('image/');
      if (!valid) setError(SIZE_ERROR);
      const photo: Photo = { id: nextId.current++, url: '', status: valid ? 'loading' : 'failed' };
      return { photo, file, valid };
    });
    commit([...listRef.current, ...added.map((item) => item.photo)]);
    added.filter((item) => item.valid).forEach((item) => upload(item.photo.id, item.file));
  }

  function addFiles(files: File[]) {
    setError('');
    attach(files);
  }

  function remove(id: number) {
    waiting.current = [];
    commit(listRef.current.filter((photo) => photo.id !== id));
    setError('');
  }

  const restore = (urls: string[]) =>
    commit(urls.map((url) => ({ id: nextId.current++, url, status: 'done' as const })));

  const urls = photos.filter((photo) => photo.status === 'done').map((photo) => photo.url);
  const busy = photos.some((photo) => photo.status === 'loading');

  return { photos, error, urls, busy, addFiles, remove, restore };
}

export type Photos = ReturnType<typeof usePhotos>;
