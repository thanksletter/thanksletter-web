import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';

export type OpenedGuestNote = {
  senderNickname: string | null;
  content: string;
  signature: string;
  photos: { fileId: string; url: string }[];
  sentAt: string;
  expiresAt: string;
};

export async function openGuestNote(token: string, password: string | null) {
  return readData(
    await http
      .post(`/api/guest-notes/${encodeURIComponent(token)}/open`, { json: { password } })
      .json<Payload<OpenedGuestNote>>(),
  );
}
