import { ConfirmDock, LineField, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { type ComponentPropsWithoutRef, type ReactNode, useEffect, useRef, useState } from 'react';

import styles from './edit-field-dialog.module.scss';

type FieldProps = Omit<
  ComponentPropsWithoutRef<'input'>,
  'className' | 'type' | 'id' | 'value' | 'onChange' | 'onKeyDown'
>;

type EditFieldDialogProps = {
  name: string;
  open: boolean;
  title: string;
  body: string;
  label: string;
  initial: string;
  notice?: ReactNode;
  field: FieldProps;
  selectSignal?: number;
  canSave: (value: string) => boolean;
  onSave: (value: string) => boolean | Promise<boolean>;
  onClose: () => void;
};

export function EditFieldDialog({
  name,
  open,
  title,
  body,
  label,
  initial,
  notice,
  field,
  selectSignal,
  canSave,
  onSave,
  onClose,
}: EditFieldDialogProps) {
  const [draft, setValue] = useState<string | null>(null);
  const value = draft ?? initial;
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && !field.disabled) inputRef.current?.select();
  }, [open, field.disabled, selectSignal]);

  const submit = async () => {
    if (saving || !canSave(value)) return;
    setSaving(true);
    try {
      if (await onSave(value)) onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layer open={open} onClose={onClose} data-name={name} aria-labelledby={`${name}-title`}>
      <Sheet>
        <h2 className={ui.sheetTitle} id={`${name}-title`}>
          {title}
        </h2>
        <p className={ui.sheetBody}>{body}</p>
        {notice}
        <LineField
          {...field}
          className={styles.field}
          ref={inputRef}
          type="text"
          id={`${name}-input`}
          label={label}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) void submit();
          }}
        />
        <ConfirmDock
          confirmLabel="저장"
          onCancel={onClose}
          onConfirm={() => void submit()}
          disabled={saving || !canSave(value)}
        />
      </Sheet>
    </Layer>
  );
}
