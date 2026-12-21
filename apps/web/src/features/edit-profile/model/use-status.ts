import { useQuery, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';

import {
  myProfileQuery,
  readUserSeq,
  saveStatus as saveBrowserStatus,
  STATUS_LOCK,
  updateStatusMessage,
} from '@/entities/user';
import { SaveBusyError, withSaveLock } from '@/shared/lib/save-lock';

const LOADING = '내 정보를 불러오고 있어요. 잠시 후 다시 시도해 주세요.';

export function useStatus() {
  const toast = useToast();
  const client = useQueryClient();
  const query = myProfileQuery();
  const { data: profile } = useQuery(query);

  const show = (statusMessage: string | null | undefined) =>
    client.setQueryData(query.queryKey, (saved) => saved && { ...saved, statusMessage });

  const saveStatus = async (value: string) => {
    const next = value.trim();
    if (!profile) {
      toast.show(LOADING);
      return false;
    }
    try {
      await withSaveLock(STATUS_LOCK, async () => {
        const userSeq = readUserSeq();
        await client.cancelQueries({ queryKey: query.queryKey });
        const previous = client.getQueryData(query.queryKey)?.statusMessage;
        show(next);
        try {
          await updateStatusMessage(next);
        } catch (error) {
          show(previous);
          throw error;
        }
        if (readUserSeq() !== userSeq) return;
        saveBrowserStatus('');
        await client.cancelQueries({ queryKey: query.queryKey });
        show(next);
      });
    } catch (error) {
      toast.show(error instanceof SaveBusyError ? error.message : readErrorMessage(error));
      return false;
    }
    return true;
  };

  return { status: profile?.statusMessage ?? '', saveStatus };
}

export type StatusEditor = ReturnType<typeof useStatus>;
