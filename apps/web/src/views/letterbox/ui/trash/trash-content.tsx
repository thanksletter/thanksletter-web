'use client';

import { ui } from '@thanksletter/ui';

import { PurgeDialog } from '@/features/trash-letter';

import { useLoadMore } from '../../model/use-load-more';
import { useTrash } from '../../model/use-trash';
import styles from './trash.module.scss';
import { TrashEmpty } from './trash-empty';
import { TrashHead } from './trash-head';
import { TrashHint } from './trash-hint';
import { TrashList } from './trash-list';

export function TrashContent() {
  const { items, pages, restore, openPurge, purge } = useTrash();
  const end = useLoadMore(pages, true);
  return (
    <>
      <div className={styles.trash}>
        <h1 className={ui.visuallyHidden}>휴지통</h1>
        <TrashHint />
        <TrashHead
          loaded={items.length}
          hasMore={pages.hasNextPage}
          onClear={() => openPurge('all')}
        />
        <TrashList
          items={items}
          onRestore={(code) => void restore(code)}
          onPurge={(code) => openPurge('one', code)}
        />
        <div ref={end} />
        <TrashEmpty hidden={items.length > 0} />
      </div>
      <PurgeDialog {...purge} />
    </>
  );
}
