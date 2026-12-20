import { type QueryClient, useQuery, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useSyncExternalStore } from 'react';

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

type Saving = {
  values: Map<PrivacyKey, boolean>;
  listeners: Set<() => void>;
  version: number;
  subscribe: (listener: () => void) => () => void;
};

const savingByClient = new WeakMap<QueryClient, Saving>();

function savingOf(client: QueryClient) {
  const saved = savingByClient.get(client);
  if (saved) return saved;
  const listeners = new Set<() => void>();
  const created: Saving = {
    values: new Map(),
    listeners,
    version: 0,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  savingByClient.set(client, created);
  return created;
}

function changeSaving(saving: Saving, change: () => void) {
  change();
  saving.version += 1;
  saving.listeners.forEach((listener) => listener());
}

export function usePrivacy() {
  const toast = useToast();
  const client = useQueryClient();
  const saving = savingOf(client);
  useSyncExternalStore(
    saving.subscribe,
    () => saving.version,
    () => saving.version,
  );
  const query = myProfileQuery();
  const { data: profile } = useQuery(query);

  const show = (key: PrivacyKey, enabled: boolean) =>
    client.setQueryData(
      query.queryKey,
      (saved) => saved && { ...saved, [SETTINGS[key].field]: enabled },
    );

  const toggle = async (key: PrivacyKey, enabled: boolean) => {
    if (!profile || saving.values.has(key)) return;
    changeSaving(saving, () => saving.values.set(key, enabled));
    try {
      await client.cancelQueries({ queryKey: query.queryKey });
      show(key, enabled);
      await SETTINGS[key].save(enabled);
      changeSaving(saving, () => saving.values.delete(key));
      await client.cancelQueries({ queryKey: query.queryKey });
      show(key, enabled);
    } catch (error) {
      changeSaving(saving, () => saving.values.delete(key));
      show(key, !enabled);
      toast.show(readErrorMessage(error));
    }
  };

  return {
    ready: profile !== undefined,
    isEnabled: (key: PrivacyKey) =>
      saving.values.get(key) ?? profile?.[SETTINGS[key].field] ?? false,
    toggle,
  };
}
