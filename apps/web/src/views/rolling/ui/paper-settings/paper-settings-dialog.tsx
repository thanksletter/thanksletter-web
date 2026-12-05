import { SettingsDialog } from '@/features/edit-rolling-paper';

import { useRollingContext } from '../../model/rolling-context';
import { PaintPicker } from '../background-picker/paint-picker';
import { PatternPicker } from '../background-picker/pattern-picker';
import styles from '../rolling.module.scss';

const PICKERS = { Pattern: PatternPicker, Paint: PaintPicker };

export function PaperSettingsDialog() {
  const { dialogs, settings } = useRollingContext();
  return (
    <SettingsDialog
      open={dialogs.dialog === 'background'}
      onClose={() => dialogs.closeDialog('background')}
      settings={settings}
      pickers={PICKERS}
      labelClassName={styles.paperGroupLabel}
    />
  );
}
