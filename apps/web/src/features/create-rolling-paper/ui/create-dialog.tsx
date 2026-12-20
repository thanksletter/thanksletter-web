import { ConfirmDock, LineField, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { classNames as cx } from '@thanksletter/utils';

import type {
  BackgroundPickers,
  CreateDialogClasses,
  CreateFormView,
} from '../model/create-form-view';
import styles from './create-dialog.module.scss';
import { CreateIntro } from './create-intro';
import { GroupFields } from './group-fields';

type CreateDialogProps = {
  open: boolean;
  onClose: () => void;
  form: CreateFormView;
  statusOf: (friendId: string) => string;
  pickers: BackgroundPickers;
  classes: CreateDialogClasses;
};

export function CreateDialog({
  open,
  onClose,
  form,
  statusOf,
  pickers,
  classes,
}: CreateDialogProps) {
  const { Pattern, Paint } = pickers;
  return (
    <Layer open={open} onClose={onClose} aria-labelledby="group-title">
      <Sheet panel className={cx(classes.sheet, styles.paperCreate)}>
        <h2 className={ui.sheetTitle} id="group-title">
          롤링 페이퍼 만들기
        </h2>
        <CreateIntro />
        <LineField
          id="group-name"
          label="이름"
          type="text"
          maxLength={20}
          placeholder="예: 개발팀"
          value={form.name}
          onValueChange={form.setName}
        />
        <LineField
          id="group-desc"
          label="설명"
          type="text"
          maxLength={40}
          autoComplete="off"
          placeholder="선택 · 최대 40자"
          value={form.desc}
          onValueChange={form.setDesc}
        />
        <p className={classes.label}>무늬</p>
        <Pattern value={form.background} onPick={form.setBackground} />
        <p className={classes.label}>색</p>
        <Paint value={form.background} onPick={form.setBackground} />
        <GroupFields form={form} statusOf={statusOf} classes={classes} />
        <ConfirmDock
          className={styles.paperDock}
          confirmLabel="만들기"
          disabled={!form.canCreate || form.creating}
          onCancel={onClose}
          onConfirm={form.submit}
        />
      </Sheet>
    </Layer>
  );
}
