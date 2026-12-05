import { classNames as cx } from '@thanksletter/utils';
import { Suspense } from 'react';

import { AppShell } from '@/widgets/app-shell';

import { useRollingContext } from '../../model/rolling-context';
import { PaperBar } from '../bar/paper-bar';
import { PaperViewport } from '../canvas/paper-viewport';
import { RollingDialogs } from '../dialogs/rolling-dialogs';
import { NoteEditorBar } from '../editor/note-editor-bar';
import { SelectBar } from '../editor/select-bar';
import { PaperGate } from '../gate/paper-gate';
import { PaperHub } from '../hub/paper-hub';
import styles from '../rolling.module.scss';
import { PaperTopbar } from './paper-topbar';
import { SearchSync } from './search-sync';

export function RollingShell() {
  const { wide, navigation } = useRollingContext();
  return (
    <AppShell
      className={cx(styles.paperApp, wide && styles.wideApp)}
      mainClassName={cx(styles.paperMain, navigation.view === 'hub' && styles.hubView)}
      topbar={<PaperTopbar />}
    >
      <PaperHub />
      <PaperBar />
      <PaperGate />
      <PaperViewport />
      <NoteEditorBar />
      <SelectBar />
      <RollingDialogs />
      <Suspense fallback={null}>
        <SearchSync />
      </Suspense>
    </AppShell>
  );
}
