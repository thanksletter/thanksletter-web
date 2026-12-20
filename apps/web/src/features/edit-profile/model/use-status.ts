import { useQuery, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useReducer, useRef } from 'react';

import {
  markServerFields,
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
  const saving = useRef({ latest: 0, pending: 0, confirmed: null as string | null });

  const show = (statusMessage: string | null) =>
    client.setQueryData(query.queryKey, (saved) => saved && { ...saved, statusMessage });

  const saveToServer = async (next: string, current: string | null) => {
    const state = saving.current;
    const userSeq = readUserSeq();
    if (state.pending === 0) state.confirmed = current;
    const request = ++state.latest;
    state.pending += 1;
    await client.cancelQueries({ queryKey: query.queryKey });
    show(next);
    try {
      await updateStatusMessage(next);
      state.confirmed = next;
      markServerFields(true);
      if (request === state.latest && readUserSeq() === userSeq) saveServerStatus(next);
    } catch (error) {
      if (request === state.latest) show(state.confirmed);
      throw error;
    } finally {
      state.pending -= 1;
    }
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
  const status = profile === undefined ? readStatus() : (serverStatus ?? readBrowserStatus());

  return { status, saveStatus };
}

export type StatusEditor = ReturnType<typeof useStatus>;
