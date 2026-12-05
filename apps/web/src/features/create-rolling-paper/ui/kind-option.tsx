import type { PaperKind } from '../model/create-form-view';
import styles from './create-dialog.module.scss';

type KindOptionProps = {
  kind: PaperKind;
  label: string;
  checked: boolean;
  onPick: (kind: PaperKind) => void;
};

export function KindOption({ kind, label, checked, onPick }: KindOptionProps) {
  return (
    <button
      className={styles.paperKindOption}
      type="button"
      role="radio"
      aria-checked={checked}
      data-kind={kind}
      onClick={() => onPick(kind)}
    >
      {label}
    </button>
  );
}
