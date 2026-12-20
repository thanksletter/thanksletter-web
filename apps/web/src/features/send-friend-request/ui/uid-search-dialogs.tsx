import type { UidSearchState } from '../model/use-uid-search';
import { IdConfirmDialog } from './id-confirm-dialog';
import { IdResultDialog } from './id-result-dialog';

type UidSearchDialogsProps = { search: UidSearchState };

export function UidSearchDialogs({ search }: UidSearchDialogsProps) {
  return (
    <>
      <IdResultDialog
        open={search.resultOpen}
        result={search.result}
        onClose={search.closeResult}
      />
      <IdConfirmDialog
        open={search.confirmOpen}
        name={search.person?.name ?? ''}
        onClose={search.closeConfirm}
        onConfirm={search.confirm}
      />
    </>
  );
}
