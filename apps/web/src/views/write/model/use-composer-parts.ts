import { useLayoutEffect, useRef } from 'react';

import { useSendLetter } from '@/features/send-letter';
import { useShareLetter } from '@/features/share-letter';

import type { InitialState } from './initial-state';
import type { Recipient } from './types';
import { useAutosave } from './use-autosave';
import { usePhotos } from './use-photos';
import { useRecipientPicker } from './use-recipient-picker';
import { useSign } from './use-sign';

export function useComposerParts(init: InitialState, chosen: Recipient | null, body: string) {
  const savingRef = useRef<() => void>(() => undefined);
  const markSaving = () => savingRef.current();

  const picker = useRecipientPicker();
  const photos = usePhotos(init.photos, markSaving);
  const sign = useSign(init.sign, init.userName, markSaving);
  const sender = useSendLetter(init.confirm);
  const share = useShareLetter(sender.sentLink);
  const draft = {
    recipient: chosen,
    body,
    sign: sign.sign,
    photos: photos.urls,
    photoFileIds: init.photoFileIds,
    draftId: init.draftId,
  };
  const autosave = useAutosave(draft);

  useLayoutEffect(() => {
    savingRef.current = autosave.markSaving;
  });

  return { picker, photos, sign, sender, share, draft, autosave };
}
