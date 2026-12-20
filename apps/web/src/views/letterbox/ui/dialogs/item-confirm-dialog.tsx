'use client';

import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

import { itemConfirmText } from '../../model/item-confirm-text';
import { useLetterboxContext } from '../../model/letterbox-context';

export function ItemConfirmDialog() {
  const { itemMenu } = useLetterboxContext();
  const { pending, busy } = itemMenu;
  const text = pending ? itemConfirmText(pending) : null;
  return (
    <Layer
      open={pending !== null}
      onClose={itemMenu.close}
      data-name="item-confirm"
      aria-labelledby="item-confirm-title"
    >
      <Sheet>
        <h2 className={ui.sheetTitle} id="item-confirm-title">
          {text?.title}
        </h2>
        {text?.body.map((line) => (
          <p className={ui.sheetBody} key={line}>
            {line}
          </p>
        ))}
        <ConfirmDock
          confirmLabel={text?.action}
          variant={text?.danger ? 'danger' : undefined}
          disabled={busy}
          cancelDisabled={busy}
          onCancel={itemMenu.close}
          onConfirm={itemMenu.confirm}
        />
      </Sheet>
    </Layer>
  );
}
