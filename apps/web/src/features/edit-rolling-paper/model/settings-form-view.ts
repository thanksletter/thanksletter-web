import type { ComponentType } from 'react';

import type { PaperBg } from '@/entities/rolling-paper';

export type SettingsFormView = {
  named: boolean;
  name: string;
  setName: (value: string) => void;
  desc: string;
  setDesc: (value: string) => void;
  background: PaperBg;
  setBackground: (background: PaperBg) => void;
  save: () => void;
};

type PickerProps = { value: PaperBg; onPick: (background: PaperBg) => void; className?: string };

export type SettingsPickers = {
  Pattern: ComponentType<PickerProps>;
  Paint: ComponentType<PickerProps>;
};
