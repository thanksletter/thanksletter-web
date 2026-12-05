import { requestFriend } from '@/features/send-friend-request';

import { findDirectRecipient } from './find-direct-recipient';
import { clearLayer, currentLayer, pushLayer } from './history-layer';
import type { Recipient } from './types';
import type { RecipientPicker } from './use-recipient-picker';

type DirectDeps = {
  picker: RecipientPicker;
  choose: (contact: Recipient) => void;
  enterBody: () => void;
};

export function useDirectEntry({ picker, choose, enterBody }: DirectDeps) {
  function applyDirect(advance = false) {
    if (!picker.directValid) return;
    const found = findDirectRecipient(picker.directId.trim());
    if ('error' in found) {
      picker.setIdError(found.error);
      return;
    }
    if (found.member && picker.directSave) requestFriend(found.member);
    choose(found.recipient);
    picker.setDirectId('');
    picker.setIdError('');
    if (currentLayer() === 'direct') clearLayer();
    picker.setMode('pick');
    if (advance) enterBody();
  }

  const openDirect = () => {
    picker.setOpen(false);
    picker.setMode('direct');
    pushLayer('direct');
  };

  const cancelDirect = () => {
    if (currentLayer() === 'direct') history.back();
    else picker.setMode('pick');
  };

  return { applyDirect, openDirect, cancelDirect };
}
