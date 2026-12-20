import { type Payload, readData } from '@thanksletter/api';
import { z } from 'zod';

import { http } from '@/shared/api/api-client';

import { forgetUploadedPhotos } from './note-send';

const GUEST_NOTES = '/api/guest-notes';

export const GUEST_PASSWORD_RULE = '4자 이상 20자 이하, 공백 없이 입력해 주세요.';

const guestPasswordSchema = z
  .string()
  .min(4, GUEST_PASSWORD_RULE)
  .max(20, GUEST_PASSWORD_RULE)
  .regex(/^\S+$/, GUEST_PASSWORD_RULE);

export function guestPasswordError(password: string) {
  const result = guestPasswordSchema.safeParse(password);
  return result.success ? '' : (result.error.issues[0]?.message ?? GUEST_PASSWORD_RULE);
}

export type SendGuestNoteInput = {
  content: string;
  signature: string;
  password: string;
  fileIds: string[];
  draftId?: string;
};

export type SentGuestNote = { guestNoteSeq: number; linkToken: string; expiresAt: string };

export async function sendGuestNote(input: SendGuestNoteInput) {
  const data = readData(
    await http.post(GUEST_NOTES, { json: input }).json<Payload<SentGuestNote>>(),
  );
  forgetUploadedPhotos(input.fileIds);
  return data;
}
