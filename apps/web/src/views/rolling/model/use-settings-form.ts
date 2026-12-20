import { readErrorMessage } from '@thanksletter/api';
import { useState } from 'react';

import { DEFAULT_BG, MINE, type PaperBg } from '@/entities/rolling-paper';
import { useEditRollingPaper } from '@/features/edit-rolling-paper';
import type { ShareLinkSettings } from '@/features/manage-share-link';

import type { Dialogs } from './use-dialogs';
import type { PaperMenus } from './use-paper-menus';
import type { PaperState } from './use-paper-state';

type SettingsDeps = {
  state: PaperState;
  dialogs: Dialogs;
  menus: PaperMenus;
  shareLink: ShareLinkSettings;
  notify: (text: string) => void;
};

export function useSettingsForm({ state, dialogs, menus, shareLink, notify }: SettingsDeps) {
  const [named, setNamed] = useState(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [background, setBackground] = useState<PaperBg>(DEFAULT_BG);
  const editRollingPaper = useEditRollingPaper();

  function open() {
    menus.closeAll();
    shareLink.clearMessage();
    const hasName = state.owner !== MINE;
    setBackground({ ...state.background });
    setNamed(hasName);
    setName(hasName ? (state.stored?.name ?? '') : '');
    setDesc(state.stored?.desc ?? '');
    dialogs.openDialog('background');
  }

  async function save() {
    const paper = state.stored;
    if (!paper) return;
    const trimmed = name.trim();
    const renamed = paper.key !== MINE && Boolean(trimmed) && trimmed !== paper.name;
    let message: string;
    try {
      message = await editRollingPaper.mutateAsync({
        paper,
        rename: renamed ? trimmed : null,
        background,
        desc,
      });
    } catch (error) {
      notify(readErrorMessage(error));
      return;
    }
    notify(message);
    dialogs.closeDialog('background');
    if (renamed) state.setTitle(trimmed);
  }

  return {
    named,
    name,
    setName,
    desc,
    setDesc,
    background,
    setBackground,
    open,
    save: () => void save(),
  };
}

export type SettingsForm = ReturnType<typeof useSettingsForm>;
