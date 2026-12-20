import { useQuery, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useRef } from 'react';

import {
  myProfileQuery,
  updateFriendListVisibility,
  updateInvitationAutoFriend,
} from '@/entities/user';

const SETTINGS = {
  friendList: { field: 'friendListPublic', save: updateFriendListVisibility },
  autoFriend: { field: 'invitationAutoFriend', save: updateInvitationAutoFriend },
} as const;

export type PrivacyKey = keyof typeof SETTINGS;

export function usePrivacy() {
  const toast = useToast();
  const client = useQueryClient();
  const query = myProfileQuery();
  const { data: profile } = useQuery(query);
  const saving = useRef(new Set<PrivacyKey>());

  const show = (key: PrivacyKey, enabled: boolean) =>
    client.setQueryData(
      query.queryKey,
      (saved) => saved && { ...saved, [SETTINGS[key].field]: enabled },
    );

  const toggle = async (key: PrivacyKey, enabled: boolean) => {
    if (!profile || saving.current.has(key)) return;
    saving.current.add(key);
    try {
      await client.cancelQueries({ queryKey: query.queryKey });
      show(key, enabled);
      await SETTINGS[key].save(enabled);
    } catch (error) {
      show(key, !enabled);
      toast.show(readErrorMessage(error));
    } finally {
      saving.current.delete(key);
    }
  };

  return {
    ready: profile !== undefined,
    isEnabled: (key: PrivacyKey) => profile?.[SETTINGS[key].field] ?? false,
    toggle,
  };
}
