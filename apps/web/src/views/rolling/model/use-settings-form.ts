import { useState } from 'react';

import { DEFAULT_BG, type PaperBg, paperDesc } from '@/entities/rolling-paper';
import { editRollingPaper } from '@/features/edit-rolling-paper';

import { ownerOf } from './owner-of';
import { paperTitle } from './paper-access';
import type { Dialogs } from './use-dialogs';
import type { PaperMenus } from './use-paper-menus';
import type { PaperState } from './use-paper-state';

type SettingsDeps = {
  state: PaperState;
  dialogs: Dialogs;
  menus: PaperMenus;
  notify: (text: string) => void;
};

export function useSettingsForm({ state, dialogs, menus, notify }: SettingsDeps) {
  const [named, setNamed] = useState(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [background, setBackground] = useState<PaperBg>(DEFAULT_BG);

  function open() {
    menus.closeAll();
    const hasName = state.owner !== 'mine';
    setBackground({ ...state.background });
    setNamed(hasName);
    setName(hasName ? (ownerOf(state.owner)?.name ?? '') : '');
    setDesc(paperDesc(state.owner));
    dialogs.openDialog('background');
  }

  function save() {
    const trimmed = name.trim();
    const target = ownerOf(state.owner);
    const renamed = state.owner !== 'mine' && Boolean(trimmed) && trimmed !== target?.name;
    const message = editRollingPaper({
      owner: state.owner,
      rename: renamed ? trimmed : null,
      background,
      desc,
    });
    state.setBackground({ ...background });
    dialogs.closeDialog('background');
    if (renamed) {
      state.setTitle(paperTitle(state.owner));
      state.refresh();
    }
    notify(message);
  }

  return { named, name, setName, desc, setDesc, background, setBackground, open, save };
}

export type SettingsForm = ReturnType<typeof useSettingsForm>;
