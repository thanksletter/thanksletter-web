import { useState } from 'react';

import { type Friend, readFriends } from '@/entities/friend';
import { DEFAULT_BG, isMineHidden, type PaperBg } from '@/entities/rolling-paper';
import { createGroupPaper, createMyPaper, type PaperKind } from '@/features/create-rolling-paper';

import type { Dialogs } from './use-dialogs';
import type { PaperMenus } from './use-paper-menus';
import type { PaperNavigation } from './use-paper-navigation';

type CreateDeps = {
  dialogs: Dialogs;
  menus: PaperMenus;
  navigation: PaperNavigation;
  notify: (text: string) => void;
};

const PASSWORD_PATTERN = /^(\d{4})?$/;

export function useCreateForm({ dialogs, menus, navigation, notify }: CreateDeps) {
  const [kind, setKindState] = useState<PaperKind>('solo');
  const [exists, setExists] = useState(true);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [password, setPasswordState] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [background, setBackground] = useState<PaperBg>(DEFAULT_BG);

  function setKind(next: PaperKind) {
    setKindState(next);
    setExists(next === 'solo' && !isMineHidden());
  }

  function open() {
    menus.setPaperMenu(false);
    setName('');
    setDesc('');
    setPasswordState('');
    setPicked([]);
    setBackground({ ...DEFAULT_BG });
    setFriends(readFriends().friends);
    setKind('solo');
    dialogs.openDialog('group');
  }

  function togglePick(id: string, checked: boolean) {
    setPicked((current) =>
      checked
        ? [...current.filter((item) => item !== id), id]
        : current.filter((item) => item !== id),
    );
  }

  function submit() {
    const trimmed = name.trim();
    if (kind === 'solo') {
      const message = createMyPaper(background, desc);
      dialogs.closeDialog('group');
      navigation.loadPaper('mine', 'push');
      notify(message);
      return;
    }
    const created = createGroupPaper({
      name: trimmed,
      memberIds: picked,
      background,
      password,
      desc,
    });
    dialogs.closeDialog('group');
    navigation.loadPaper(created.groupId, 'push');
    notify(created.message);
  }

  const canCreate =
    kind === 'solo'
      ? !exists
      : Boolean(name.trim()) && picked.length > 0 && PASSWORD_PATTERN.test(password);

  return {
    kind,
    setKind,
    exists,
    name,
    setName,
    desc,
    setDesc,
    password,
    setPassword: (value: string) => setPasswordState(value.replace(/\D/g, '').slice(0, 4)),
    picked,
    togglePick,
    friends,
    background,
    setBackground,
    canCreate,
    open,
    submit,
  };
}

export type CreateForm = ReturnType<typeof useCreateForm>;
