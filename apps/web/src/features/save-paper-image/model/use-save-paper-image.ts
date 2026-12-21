'use client';

import { useToast } from '@thanksletter/ui/toast';
import { useRef, useState } from 'react';

import { type PaperImage, savePaperImage } from '@/entities/rolling-paper';

const UNSAFE_NAME = /[\\/:*?"<>|]/g;

export function paperImageName(title: string) {
  const name = title.replace(UNSAFE_NAME, '').trim();
  return `롤링페이퍼-${name || '이미지'}.png`;
}

export function useSavePaperImage() {
  const toast = useToast();
  const busy = useRef(false);
  const [saving, setSaving] = useState(false);

  const save = async (paper: PaperImage) => {
    if (busy.current) return;
    if (paper.notes.length === 0) {
      toast.show('저장할 포스트잇이 없어요.');
      return;
    }
    busy.current = true;
    setSaving(true);
    try {
      await savePaperImage(paper, paperImageName(paper.title));
      toast.show('롤링 페이퍼를 이미지로 저장했어요.');
    } catch {
      toast.show('이미지를 저장하지 못했어요. 다시 시도해 주세요.');
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };

  return { save, saving };
}
