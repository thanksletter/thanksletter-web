import { readErrorMessage } from '@thanksletter/api';
import { useRef, useState } from 'react';

import { type Friend, readFriends } from '@/entities/friend';
import { DEFAULT_BG, type PaperBg, sendInvite } from '@/entities/rolling-paper';
import { useCreateRollingPaper } from '@/features/create-rolling-paper';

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
  const createGroupPaper = useCreateRollingPaper();
  const submitting = useRef(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [password, setPasswordState] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [background, setBackground] = useState<PaperBg>(DEFAULT_BG);

  function open() {
    menus.setPaperMenu(false);
    setName('');
    setDesc('');
    setPasswordState('');
    setPicked([]);
    setBackground({ ...DEFAULT_BG });
    setFriends(readFriends().friends);
    dialogs.openDialog('group');
  }

  function togglePick(id: string, checked: boolean) {
    setPicked((current) =>
      checked
        ? [...current.filter((item) => item !== id), id]
        : current.filter((item) => item !== id),
    );
  }

  async function submit() {
    if (submitting.current) return;
    submitting.current = true;
    const created = await createGroupPaper
      .mutateAsync({
        name: name.trim(),
        background,
        password,
        desc,
        invitees: picked,
      })
      .catch((error: unknown) => {
        notify(readErrorMessage(error));
        return null;
      })
      .finally(() => {
        submitting.current = false;
      });
    if (!created) return;
    picked.forEach((id) => sendInvite(created.groupId, id));
    dialogs.closeDialog('group');
    navigation.loadPaper(created.groupId, 'push');
    notify(created.message);
  }

  const canCreate = Boolean(name.trim()) && PASSWORD_PATTERN.test(password);

  return {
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
    creating: createGroupPaper.isPending,
    open,
    submit: () => void submit(),
  };
}

export type CreateForm = ReturnType<typeof useCreateForm>;
