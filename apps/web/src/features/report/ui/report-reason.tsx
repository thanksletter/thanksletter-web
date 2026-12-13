import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

type ReportReasonProps = {
  name: string;
  value: string;
  label: string;
  checked: boolean;
  onSelect: (value: string) => void;
};

export function ReportReason({ name, value, label, checked, onSelect }: ReportReasonProps) {
  return (
    <label className={ui.choice}>
      <input
        className={cx(ui.visuallyHidden, ui.choiceInput)}
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onSelect(value)}
      />
      <span className={ui.choiceMark} aria-hidden="true" />
      {label}
    </label>
  );
}
