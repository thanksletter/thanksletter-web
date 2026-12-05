import { Avatar, type AvatarTone, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { LetterPerson } from '@/entities/letter';

type ConfirmRecipientCardProps = {
  recipient: LetterPerson | null;
  disabled: boolean;
  onChange: () => void;
};

export function ConfirmRecipientCard({ recipient, disabled, onChange }: ConfirmRecipientCardProps) {
  const name = recipient?.name ?? '';

  return (
    <div className={ui.sheetCard}>
      <Avatar tone={recipient?.tone as AvatarTone}>{name.slice(0, 1)}</Avatar>
      <div className={ui.listItemBody}>
        <p className={ui.sheetCardName}>{name}</p>
      </div>
      <button
        className={cx(ui.link, ui.accent)}
        type="button"
        disabled={disabled}
        onClick={onChange}
      >
        변경
      </button>
    </div>
  );
}
