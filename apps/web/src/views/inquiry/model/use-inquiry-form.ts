'use client';

import { useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useEffect, useRef, useState } from 'react';

import { readUserId } from '@/entities/user';

import { inquiryKeys, registerInquiry } from '../api/inquiry-api';
import { acceptInquiryPhotos, type InquiryDraft, isInquiryReady } from './inquiry';

export type InquiryPhoto = { id: string; url: string; name: string; file: File };

export function useInquiryForm() {
  const toast = useToast();
  const client = useQueryClient();
  const [draft, setDraft] = useState<InquiryDraft>({ type: null, title: '', content: '' });
  const [photos, setPhotos] = useState<InquiryPhoto[]>([]);
  const [photoError, setPhotoError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const urls = useRef<string[]>([]);

  useEffect(() => () => urls.current.forEach((url) => URL.revokeObjectURL(url)), []);

  const addPhotos = (files: File[]) => {
    const { accepted, error } = acceptInquiryPhotos(photos.length, files);
    setPhotoError(error);
    const added = accepted.map((file) => {
      const url = URL.createObjectURL(file);
      urls.current.push(url);
      return { id: crypto.randomUUID(), url, name: file.name, file };
    });
    setPhotos((prev) => [...prev, ...added]);
  };

  const removePhoto = (id: string) => {
    setPhotoError('');
    setPhotos((prev) => prev.filter((photo) => photo.id !== id));
  };

  const submit = async () => {
    if (!draft.type || !isInquiryReady(draft) || submitting) return;
    setSubmitting(true);
    try {
      await registerInquiry({
        type: draft.type,
        title: draft.title,
        content: draft.content,
        files: photos.map((photo) => photo.file),
      });
      await client.invalidateQueries({ queryKey: inquiryKeys.all(readUserId()) });
      setDone(true);
    } catch (error) {
      toast.show(readErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return {
    draft,
    update: (patch: Partial<InquiryDraft>) => setDraft((prev) => ({ ...prev, ...patch })),
    photos,
    photoError,
    addPhotos,
    removePhoto,
    ready: isInquiryReady(draft),
    submitting,
    submit: () => void submit(),
    done,
  };
}
