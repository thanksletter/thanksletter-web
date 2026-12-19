'use client';

import { Button, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

import { GUEST_NOTE_TEXT } from '../model/guest-note-text';
import styles from './guest-dialog.module.scss';

type GuestChoiceDialogProps = {
  open: boolean;
  onClose: () => void;
  onChooseFriend: () => void;
  onChooseLink: () => void;
};

export function GuestChoiceDialog({
  open,
  onClose,
  onChooseFriend,
  onChooseLink,
}: GuestChoiceDialogProps) {
  return (
    <Layer open={open} onClose={onClose} aria-labelledby="guest-choice-title">
      <Sheet>
        <h2 className={ui.sheetTitle} id="guest-choice-title">
          {GUEST_NOTE_TEXT.choiceTitle}
        </h2>
        <div className={styles.choices}>
          <Button block onClick={onChooseFriend}>
            {GUEST_NOTE_TEXT.chooseFriend}
          </Button>
          <Button block variant="ghost" onClick={onChooseLink}>
            {GUEST_NOTE_TEXT.chooseLink}
          </Button>
        </div>
      </Sheet>
    </Layer>
  );
}
