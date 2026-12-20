import { useQuery, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useReducer } from 'react';

import {
  myProfileQuery,
  readBrowserStatus,
  readStatus,
  readUserSeq,
  saveServerStatus,
  saveStatus as saveBrowserStatus,
  updateStatusMessage,
} from '@/entities/user';

export function useStatus() {
  const toast = useToast();
  const client = useQueryClient();
  const query = myProfileQuery();
  const { data: profile } = useQuery(query);
  const [, refresh] = useReducer((value: number) => value + 1, 0);

  const show = (statusMessage: string | null) =>
    client.setQueryData(query.queryKey, (saved) => saved && { ...saved, statusMessage });

  const saveToServer = async (next: string, previous: string | null) => {
    const userSeq = readUserSeq();
    await client.cancelQueries({ queryKey: query.queryKey });
    show(next);
    try {
      await updateStatusMessage(next);
    } catch (error) {
      show(previous);
      throw error;
    }
    if (readUserSeq() === userSeq) saveServerStatus(next);
  };

  const saveStatus = async (value: string) => {
    const next = value.trim();
    try {
      const { statusMessage } = await client.ensureQueryData(query);
      if (statusMessage === undefined) saveBrowserStatus(next);
      else await saveToServer(next, statusMessage);
    } catch (error) {
      toast.show(readErrorMessage(error));
      return false;
    }
    refresh();
    return true;
  };

  const serverStatus = profile?.statusMessage;
  const status = serverStatus === undefined ? readStatus() : (serverStatus ?? readBrowserStatus());

  return { status, saveStatus };
}

export type StatusEditor = ReturnType<typeof useStatus>;
