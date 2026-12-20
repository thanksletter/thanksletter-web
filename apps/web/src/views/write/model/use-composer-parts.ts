import { useSendGuestNote, useSendLetter } from '@/features/send-letter';

import type { InitialState } from './initial-state';
import { contentOf, isChanged } from './letter-change';
import type { Recipient } from './types';
import { useLocalDraft } from './use-local-draft';
import { usePhotos } from './use-photos';
import { useRecipientPicker } from './use-recipient-picker';
import { useSign } from './use-sign';

export function useComposerParts(init: InitialState, chosen: Recipient | null, body: string) {
  const picker = useRecipientPicker();
  const photos = usePhotos(init.photos);
  const sign = useSign(init.sign, init.userName);
  const sender = useSendLetter(false);
  const guest = useSendGuestNote();
  const draft = {
    recipient: chosen,
    body,
    sign: sign.current,
    photos: photos.urls,
    photoFileIds: init.photoFileIds,
    draftId: init.draftId,
  };
  const changed = photos.busy || isChanged(contentOf(draft, init.userName), init.base);
  const localDraft = useLocalDraft(draft, changed, init.fromServer);

  return { picker, photos, sign, sender, guest, draft, changed, localDraft };
}
