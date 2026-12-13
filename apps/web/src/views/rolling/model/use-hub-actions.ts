import { useDeleteRollingPaper } from '@/features/delete-rolling-paper';

import type { PaperEntry } from './paper-access';
import type { PaperNavigation } from './use-paper-navigation';

export function useHubActions(navigation: PaperNavigation) {
  const deleteRollingPaper = useDeleteRollingPaper(() => navigation.showHub());

  function deletePaper(entry: PaperEntry) {
    void deleteRollingPaper(entry.key);
  }

  return { deletePaper };
}
