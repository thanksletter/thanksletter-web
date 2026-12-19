import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

import { REPLY_GUEST_NOTE_TEXT } from '../model/reply-guest-note-text';

type LoginRequiredDialogProps = {
  open: boolean;
  name: string;
  onClose: () => void;
  onLogin: () => void;
};

export function LoginRequiredDialog({ open, name, onClose, onLogin }: LoginRequiredDialogProps) {
  return (
    <Layer open={open} onClose={onClose} aria-labelledby="guest-note-login-title">
      <Sheet>
        <h2 className={ui.sheetTitle} id="guest-note-login-title">
          {REPLY_GUEST_NOTE_TEXT.loginTitle}
        </h2>
        <p className={ui.sheetBody}>{REPLY_GUEST_NOTE_TEXT.loginBody(name)}</p>
        <ConfirmDock
          confirmLabel={REPLY_GUEST_NOTE_TEXT.login}
          cancelLabel={REPLY_GUEST_NOTE_TEXT.close}
          onCancel={onClose}
          onConfirm={onLogin}
        />
      </Sheet>
    </Layer>
  );
}
