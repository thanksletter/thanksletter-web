import { SettingsDialog } from '@/features/edit-rolling-paper';
import { ShareLinkSection } from '@/features/manage-share-link';

import { useRollingContext } from '../../model/rolling-context';
import { PaintPicker } from '../background-picker/paint-picker';
import { PatternPicker } from '../background-picker/pattern-picker';
import styles from '../rolling.module.scss';

const PICKERS = { Pattern: PatternPicker, Paint: PaintPicker };

export function PaperSettingsDialog() {
  const { dialogs, settings, shareLink } = useRollingContext();
  const open = dialogs.dialog === 'background';
  return (
    <SettingsDialog
      open={open}
      onClose={() => dialogs.closeDialog('background')}
      settings={settings}
      pickers={PICKERS}
      labelClassName={styles.paperGroupLabel}
    >
      {open && shareLink.shareToken !== null && (
        <ShareLinkSection
          shareToken={shareLink.shareToken}
          link={shareLink}
          labelClassName={styles.paperGroupLabel}
          onReissue={() => {
            shareLink.clearMessage();
            dialogs.openDialog('reissue');
          }}
        />
      )}
    </SettingsDialog>
  );
}
