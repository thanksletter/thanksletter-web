import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';

export type AcceptedGuestNote = {
  noteSeq: number;
  senderUserSeq: number;
  senderNickname: string | null;
};

export async function acceptGuestNote(token: string, password: string | null) {
  return readData(
    await http
      .post(`/api/guest-notes/${encodeURIComponent(token)}/accept`, { json: { password } })
      .json<Payload<AcceptedGuestNote>>(),
  );
}
