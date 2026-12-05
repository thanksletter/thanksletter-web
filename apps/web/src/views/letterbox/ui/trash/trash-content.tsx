'use client';

import { ui } from '@thanksletter/ui';

import { PurgeDialog } from '@/features/trash-letter';

import { useTrash } from '../../model/use-trash';
import styles from './trash.module.scss';
import { TrashEmpty } from './trash-empty';
import { TrashHead } from './trash-head';
import { TrashHint } from './trash-hint';
import { TrashList } from './trash-list';

export function TrashContent() {
  const { items, restore, openPurge, purge } = useTrash();
  return (
    <>
      <div className={styles.trash}>
        <h1 className={ui.visuallyHidden}>휴지통</h1>
        <TrashHint />
        <TrashHead total={items.length} onClear={() => openPurge('all')} />
        <TrashList items={items} onRestore={restore} onPurge={(code) => openPurge('one', code)} />
        <TrashEmpty hidden={items.length > 0} />
      </div>
      <PurgeDialog {...purge} />
    </>
  );
}
