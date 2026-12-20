import { ConfirmDock, LineField, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import type { ReactNode } from 'react';

import type { SettingsFormView, SettingsPickers } from '../model/settings-form-view';

type SettingsDialogProps = {
  open: boolean;
  onClose: () => void;
  settings: SettingsFormView;
  pickers: SettingsPickers;
  labelClassName: string;
  children?: ReactNode;
};

export function SettingsDialog({
  open,
  onClose,
  settings,
  pickers,
  labelClassName,
  children,
}: SettingsDialogProps) {
  const { Pattern, Paint } = pickers;
  return (
    <Layer open={open} onClose={onClose} aria-labelledby="bg-title">
      <Sheet panel>
        <h2 className={ui.sheetTitle} id="bg-title">
          롤링 페이퍼 설정
        </h2>
        <p className={ui.sheetBody}>
          붙어 있는 포스트잇은 그대로 두고 이름, 설명, 배경만 변경해요.
        </p>
        <LineField
          fieldHidden={!settings.named}
          id="settings-name"
          label="이름"
          type="text"
          maxLength={20}
          autoComplete="off"
          value={settings.name}
          onValueChange={settings.setName}
        />
        <LineField
          id="settings-desc"
          label="설명"
          type="text"
          maxLength={40}
          autoComplete="off"
          placeholder="선택 · 최대 40자"
          value={settings.desc}
          onValueChange={settings.setDesc}
        />
        <p className={labelClassName}>무늬</p>
        <Pattern value={settings.background} onPick={settings.setBackground} />
        <p className={labelClassName}>색</p>
        <Paint value={settings.background} onPick={settings.setBackground} />
        {children}
        <ConfirmDock confirmLabel="변경하기" onCancel={onClose} onConfirm={settings.save} />
      </Sheet>
    </Layer>
  );
}
