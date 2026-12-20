import { type QueryClient, useQuery, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';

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

const savingByClient = new WeakMap<QueryClient, Map<PrivacyKey, boolean>>();

function savingOf(client: QueryClient) {
  const saved = savingByClient.get(client);
  if (saved) return saved;
  const created = new Map<PrivacyKey, boolean>();
  savingByClient.set(client, created);
  return created;
}

export function usePrivacy() {
  const toast = useToast();
  const client = useQueryClient();
  const saving = savingOf(client);
  const query = myProfileQuery();
  const { data: profile } = useQuery(query);

  const show = (key: PrivacyKey, enabled: boolean) =>
    client.setQueryData(
      query.queryKey,
      (saved) => saved && { ...saved, [SETTINGS[key].field]: enabled },
    );

  const toggle = async (key: PrivacyKey, enabled: boolean) => {
    if (!profile || saving.has(key)) return;
    saving.set(key, enabled);
    try {
      await client.cancelQueries({ queryKey: query.queryKey });
      show(key, enabled);
      await SETTINGS[key].save(enabled);
      saving.delete(key);
      await client.cancelQueries({ queryKey: query.queryKey });
      show(key, enabled);
    } catch (error) {
      saving.delete(key);
      show(key, !enabled);
      toast.show(readErrorMessage(error));
    }
  };

  return {
    ready: profile !== undefined,
    isEnabled: (key: PrivacyKey) => saving.get(key) ?? profile?.[SETTINGS[key].field] ?? false,
    toggle,
  };
}
