import { ui } from '@thanksletter/ui';
import { type ReactNode } from 'react';

import { type Tab } from '../../model/letterbox';

type InboxTabProps = { tab: Tab; selected: boolean; onSelect: () => void; children: ReactNode };

export function InboxTab({ tab, selected, onSelect, children }: InboxTabProps) {
  return (
    <button
      className={ui.tab}
      type="button"
      role="tab"
      aria-selected={selected}
      data-tab={tab}
      onClick={onSelect}
    >
      {children}
    </button>
  );
}
