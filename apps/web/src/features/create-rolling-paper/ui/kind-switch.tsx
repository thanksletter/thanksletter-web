import type { PaperKind } from '../model/create-form-view';
import styles from './create-dialog.module.scss';
import { KindOption } from './kind-option';

type KindSwitchProps = { value: PaperKind; onPick: (kind: PaperKind) => void };

export function KindSwitch({ value, onPick }: KindSwitchProps) {
  return (
    <div className={styles.paperKind} role="radiogroup" aria-label="종류">
      <KindOption kind="solo" label="나에게 받기" checked={value === 'solo'} onPick={onPick} />
      <KindOption kind="group" label="함께 쓰기" checked={value === 'group'} onPick={onPick} />
    </div>
  );
}
