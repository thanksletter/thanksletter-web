import type { ComponentType } from 'react';

import type { Friend } from '@/entities/friend';
import type { PaperBg } from '@/entities/rolling-paper';

export type PaperKind = 'solo' | 'group';

export type CreateFormView = {
  kind: PaperKind;
  setKind: (kind: PaperKind) => void;
  exists: boolean;
  name: string;
  setName: (value: string) => void;
  desc: string;
  setDesc: (value: string) => void;
  password: string;
  setPassword: (value: string) => void;
  picked: string[];
  togglePick: (friendId: string, checked: boolean) => void;
  friends: Friend[];
  background: PaperBg;
  setBackground: (background: PaperBg) => void;
  canCreate: boolean;
  submit: () => void;
};

type PickerProps = { value: PaperBg; onPick: (background: PaperBg) => void; className?: string };

export type BackgroundPickers = {
  Pattern: ComponentType<PickerProps>;
  Paint: ComponentType<PickerProps>;
};

export type CreateDialogClasses = {
  sheet: string;
  label: string;
  list: string;
  row: string;
  name: string;
};
