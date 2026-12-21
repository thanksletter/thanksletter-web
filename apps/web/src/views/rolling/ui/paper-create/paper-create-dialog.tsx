import { useMyStatus } from '@/entities/user';
import { CreateDialog } from '@/features/create-rolling-paper';

import { statusOf } from '../../model/people';
import { useRollingContext } from '../../model/rolling-context';
import { PaintPicker } from '../background-picker/paint-picker';
import { PatternPicker } from '../background-picker/pattern-picker';
import styles from '../rolling.module.scss';

const PICKERS = { Pattern: PatternPicker, Paint: PaintPicker };

const CLASSES = {
  sheet: styles.paperGroupSheet,
  label: styles.paperGroupLabel,
  list: styles.paperPickList,
  row: styles.paperPick,
  name: styles.paperPickName,
};

export function PaperCreateDialog() {
  const { dialogs, createForm } = useRollingContext();
  const myStatus = useMyStatus();
  return (
    <CreateDialog
      open={dialogs.dialog === 'group'}
      onClose={() => dialogs.closeDialog('group')}
      form={createForm}
      statusOf={(id: string) => statusOf(id, myStatus)}
      pickers={PICKERS}
      classes={CLASSES}
    />
  );
}
