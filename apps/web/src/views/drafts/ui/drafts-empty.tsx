import { NoteIcon, StateView, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { StartWritingButton } from '@/features/start-writing';

import { DRAFTS_TEXT } from '../model/drafts-text';

export function DraftsEmpty() {
  return (
    <StateView
      mark={<NoteIcon />}
      title={DRAFTS_TEXT.emptyTitle}
      body={DRAFTS_TEXT.emptyBody}
      actions={
        <StartWritingButton className={cx(ui.btn, ui.medium, ui.ghost)}>
          {DRAFTS_TEXT.emptyAction}
        </StartWritingButton>
      }
    />
  );
}
