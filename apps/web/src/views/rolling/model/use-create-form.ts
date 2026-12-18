import { readErrorMessage } from '@thanksletter/api';
import { useState } from 'react';

import { type Friend, readFriends } from '@/entities/friend';
import { DEFAULT_BG, MINE, type PaperBg, sendInvite } from '@/entities/rolling-paper';
import {
  type PaperKind,
  useCreatePersonalPaper,
  useCreateRollingPaper,
} from '@/features/create-rolling-paper';

import type { Dialogs } from './use-dialogs';
import type { PaperMenus } from './use-paper-menus';
import type { PaperNavigation } from './use-paper-navigation';
import type { PaperState } from './use-paper-state';

type CreateDeps = {
  state: PaperState;
  dialogs: Dialogs;
  menus: PaperMenus;
  navigation: PaperNavigation;
  notify: (text: string) => void;
};

const PASSWORD_PATTERN = /^(\d{4})?$/;

export function useCreateForm({ state, dialogs, menus, navigation, notify }: CreateDeps) {
  const createGroupPaper = useCreateRollingPaper();
  const createPersonalPaper = useCreatePersonalPaper();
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
    setExists(next === 'solo' && state.papers.some((paper) => paper.key === MINE));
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

  async function submitPersonal() {
    const created = await createPersonalPaper.mutateAsync(background).catch((error: unknown) => {
      notify(readErrorMessage(error));
      return null;
    });
    if (!created) return;
    dialogs.closeDialog('group');
    navigation.loadPaper(MINE, 'push');
    notify(created.message);
  }

  async function submit() {
    if (kind === 'solo') {
      await submitPersonal();
      return;
    }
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
      });
    if (!created) return;
    picked.forEach((id) => sendInvite(created.groupId, id));
    dialogs.closeDialog('group');
    navigation.loadPaper(created.groupId, 'push');
    notify(
      picked.length > 0
        ? `${name.trim()} 롤링 페이퍼를 만들었어요. 친구 ${picked.length}명에게 초대를 보냈어요.`
        : created.message,
    );
  }

  const canCreate =
    kind === 'solo'
      ? !exists && !createPersonalPaper.isPending
      : Boolean(name.trim()) && PASSWORD_PATTERN.test(password);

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
    submit: () => void submit(),
  };
}

export type CreateForm = ReturnType<typeof useCreateForm>;
