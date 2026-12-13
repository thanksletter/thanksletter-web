'use client';

import { useToast } from '@thanksletter/ui/toast';

import { type Letter, saveLetterImage } from '@/entities/letter';

export function useSaveLetterImage() {
  const toast = useToast();
  return async (received: Letter) => {
    const letter = {
      date: received.date,
      to: `${received.to.name}에게`,
      body: received.body,
      sign: `${received.sign ?? received.from.name} 드림`,
    };
    try {
      await saveLetterImage(letter, `편지-${received.from.name}.png`);
      toast.show('편지를 이미지로 저장했어요.');
    } catch {
      toast.show('이미지를 저장하지 못했어요. 다시 시도해 주세요.');
    }
  };
}
