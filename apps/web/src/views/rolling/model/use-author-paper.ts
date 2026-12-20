import { readErrorMessage, readErrorStatus } from '@thanksletter/api';
import { useEffect, useRef } from 'react';

import { fetchFriendShareToken, linkKey, type RollingNote } from '@/entities/rolling-paper';

import { authorFriend } from './people';
import type { Dialogs } from './use-dialogs';
import type { PaperNavigation } from './use-paper-navigation';
import type { PaperState } from './use-paper-state';

const NOT_FOUND = 404;

type AuthorPaperDeps = {
  state: PaperState;
  dialogs: Dialogs;
  navigation: PaperNavigation;
  detail: RollingNote | null;
  notify: (text: string) => void;
};

export function useAuthorPaper({ state, dialogs, navigation, detail, notify }: AuthorPaperDeps) {
  const request = useRef(0);
  const pending = useRef(false);
  const opened = dialogs.dialog === 'note';

  useEffect(
    () => () => {
      request.current += 1;
      pending.current = false;
    },
    [opened, detail],
  );

  async function openAuthorPaper() {
    const friend = authorFriend(detail, state.owner);
    if (!friend || pending.current) return;
    const current = ++request.current;
    const { search } = location;
    pending.current = true;
    let shareToken = '';
    let message = `${friend.name} 님의 롤링 페이퍼를 확인할 수 없어요.`;
    try {
      shareToken = await fetchFriendShareToken(friend.uid);
    } catch (error) {
      if (readErrorStatus(error) !== NOT_FOUND) message = readErrorMessage(error);
    }
    if (current !== request.current) return;
    pending.current = false;
    if (location.search !== search) return;
    dialogs.closeDialog('note');
    if (!shareToken) notify(message);
    else if (linkKey(shareToken) !== state.owner) navigation.loadPaper(linkKey(shareToken), 'push');
  }

  return () => void openAuthorPaper();
}
