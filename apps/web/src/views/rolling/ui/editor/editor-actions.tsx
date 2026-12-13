import { Button } from '@thanksletter/ui';

import styles from '../rolling.module.scss';

type EditorActionsProps = { canSave: boolean; onCancel: () => void; onSave: () => void };

export function EditorActions({ canSave, onCancel, onSave }: EditorActionsProps) {
  return (
    <span className={styles.paperEditorActions}>
      <Button variant="ghost" size="small" onClick={onCancel}>
        취소
      </Button>
      <Button
        size="small"
        type="submit"
        title="Alt+Enter로도 남길 수 있어요"
        disabled={!canSave}
        onClick={(event) => {
          event.preventDefault();
          onSave();
        }}
      >
        남기기
      </Button>
    </span>
  );
}
