import { useQuery, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useRef } from 'react';

import { myProfileQuery, type NotificationSettingType, updateNotification } from '@/entities/user';

const SETTINGS = {
  paper: { type: 'POST_IT_RECEIVED', field: 'postItNotification' },
  friend: { type: 'FRIEND_REQUEST_RECEIVED', field: 'friendRequestNotification' },
  letter: { type: 'NOTE_RECEIVED', field: 'noteNotification' },
} as const satisfies Record<string, { type: NotificationSettingType; field: string }>;

export type NotifyKey = keyof typeof SETTINGS;

export function useNotify() {
  const toast = useToast();
  const client = useQueryClient();
  const query = myProfileQuery();
  const { data: profile } = useQuery(query);
  const saving = useRef(new Set<NotifyKey>());

  const show = (key: NotifyKey, enabled: boolean) =>
    client.setQueryData(
      query.queryKey,
      (saved) => saved && { ...saved, [SETTINGS[key].field]: enabled },
    );

  const toggle = async (key: NotifyKey, enabled: boolean) => {
    if (!profile || saving.current.has(key)) return;
    saving.current.add(key);
    try {
      await client.cancelQueries({ queryKey: query.queryKey });
      show(key, enabled);
      await updateNotification(SETTINGS[key].type, enabled);
    } catch (error) {
      show(key, !enabled);
      toast.show(readErrorMessage(error));
    } finally {
      saving.current.delete(key);
    }
  };

  return {
    ready: profile !== undefined,
    isEnabled: (key: NotifyKey) => profile?.[SETTINGS[key].field] ?? true,
    toggle,
  };
}
