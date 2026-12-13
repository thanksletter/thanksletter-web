import { useState } from 'react';

import { requestAuthor } from '@/features/send-friend-request';
import { useWriteTo } from '@/features/start-writing';

import { AUTHOR_TONES } from './constants';
import { type ProfileView, profileView } from './people';
import type { Dialogs } from './use-dialogs';
import type { PaperState } from './use-paper-state';

type ProfileDeps = { state: PaperState; dialogs: Dialogs; notify: (text: string) => void };

export function useAuthorProfile({ state, dialogs, notify }: ProfileDeps) {
  const writeTo = useWriteTo();
  const [profile, setProfile] = useState<ProfileView | null>(null);

  function openProfile(name: string) {
    setProfile(profileView(name, state.userName));
    dialogs.openDialog('profile');
  }

  function profileAction() {
    if (!profile?.action) return;
    if (profile.action.mode === 'write' && profile.friend) {
      writeTo({ name: profile.name, uid: profile.friend.uid, tone: profile.friend.tone });
      return;
    }
    const message = requestAuthor(profile.name, AUTHOR_TONES.get(profile.name) ?? 8);
    dialogs.closeDialog('profile');
    notify(message);
  }

  return { profile, openProfile, profileAction };
}
