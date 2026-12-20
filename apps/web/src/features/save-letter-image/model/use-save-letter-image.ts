'use client';

import { useToast } from '@thanksletter/ui/toast';

import {
  fetchReceivedLetter,
  type Letter,
  loadLetterPhotos,
  saveLetterImage,
} from '@/entities/letter';

const RENEW_LIMIT_MS = 15_000;

async function renewPhotoUrls(letter: Letter) {
  try {
    const signal = AbortSignal.timeout(RENEW_LIMIT_MS);
    return (await fetchReceivedLetter(letter.code, letter.to.name, signal)).photos ?? [];
  } catch {
    return [];
  }
}

const isLoaded = (photo: ImageBitmap | null): photo is ImageBitmap => photo !== null;

async function loadPhotos(letter: Letter) {
  const urls = letter.photos ?? [];
  const photos = await loadLetterPhotos(urls);
  if (photos.every(isLoaded)) return photos;
  const renewed = await renewPhotoUrls(letter);
  if (renewed.length !== urls.length) return photos.filter(isLoaded);
  const retried = await loadLetterPhotos(renewed.map((url, index) => (photos[index] ? null : url)));
  return photos.map((photo, index) => photo ?? retried[index] ?? null).filter(isLoaded);
}

function savedText(total: number, loaded: number) {
  if (loaded === total) return '편지를 이미지로 저장했어요.';
  if (loaded === 0) return '사진을 불러오지 못해 글만 이미지로 저장했어요.';
  return `사진 ${total - loaded}장을 불러오지 못해 나머지만 이미지로 저장했어요.`;
}

export function useSaveLetterImage() {
  const toast = useToast();
  return async (received: Letter) => {
    let photos: ImageBitmap[] = [];
    try {
      photos = await loadPhotos(received);
      const letter = {
        date: received.date,
        to: `${received.to.name}에게`,
        body: received.body,
        sign: `${received.sign ?? received.from.name} 드림`,
        photos,
      };
      await saveLetterImage(letter, `편지-${received.from.name}.png`);
      toast.show(savedText(received.photos?.length ?? 0, photos.length));
    } catch {
      toast.show('이미지를 저장하지 못했어요. 다시 시도해 주세요.');
    } finally {
      photos.forEach((photo) => photo.close());
    }
  };
}
