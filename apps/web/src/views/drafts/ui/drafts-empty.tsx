import { NoteIcon, StateView, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';

import { DRAFTS_TEXT } from '../model/drafts-text';

export function DraftsEmpty() {
  return (
    <StateView
      mark={<NoteIcon />}
      title={DRAFTS_TEXT.emptyTitle}
      body={DRAFTS_TEXT.emptyBody}
      actions={
        <Link className={cx(ui.btn, ui.medium, ui.ghost)} href={routes.write}>
          {DRAFTS_TEXT.emptyAction}
        </Link>
      }
    />
  );
}
