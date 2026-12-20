'use client';

import { useCallback, useEffect, useState } from 'react';

import { hasSavedFriends, newFriendsMessage, syncFriends } from '@/entities/friend';
import { readUserSeq } from '@/entities/user';
import { useAnswerRequest } from '@/features/answer-friend-request';
import { useMemoEditor } from '@/features/edit-friend-memo';
import { useUnfriend } from '@/features/unfriend';

import type { FriendsApi } from './friends-context';
import { useFriendAdd } from './use-friend-add';
import { useFriendMenu } from './use-friend-menu';
import { useFriends } from './use-friends';
import { useRequestDetail } from './use-request-detail';
import { useRequestsView } from './use-requests-view';

export function useFriendsPage() {
  const data = useFriends();
  const [notice, setNotice] = useState('');
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    void syncFriends(readUserSeq())
      .then((joined) => {
        if (!hasSavedFriends()) setFailed(true);
        const message = newFriendsMessage(joined);
        if (message) setNotice(message);
      })
      .catch(() => setFailed(true));
  }, []);
  useEffect(load, [load]);
  const retry = () => {
    setFailed(false);
    load();
  };
  const [unfriendOpen, setUnfriendOpen] = useState(false);
  const requestsView = useRequestsView();
  const actions = useAnswerRequest({
    notify: setNotice,
    onRequestsEmpty: requestsView.closeIfOpen,
  });
  const unfriendFriend = useUnfriend();
  const memo = useMemoEditor(() => setNotice('설명을 저장했어요.'));
  const menu = useFriendMenu();
  const detail = useRequestDetail();
  const add = useFriendAdd();

  const api: FriendsApi = {
    menu,
    memoOf: memo.memoOf,
    onUnfriend: () => {
      menu.close();
      setUnfriendOpen(true);
    },
    onEditMemo: (friend) => {
      menu.close();
      memo.start(friend);
    },
    onOpenRequest: detail.show,
    isAnswering: actions.busy,
    onAccept: actions.accept,
    onReject: actions.reject,
  };

  const unfriend = {
    open: unfriendOpen,
    name: menu.friend?.name ?? '',
    close: () => setUnfriendOpen(false),
    confirm: () => {
      setUnfriendOpen(false);
      if (menu.friend) unfriendFriend(menu.friend);
    },
  };

  const decide = (decision: 'accept' | 'reject' | 'block') => {
    detail.close();
    if (!detail.request) return;
    if (decision === 'accept') actions.accept(detail.request);
    if (decision === 'reject') actions.reject(detail.request);
    if (decision === 'block') actions.blockRequest(detail.request);
  };

  return { data, failed, retry, notice, requestsView, api, memo, detail, decide, add, unfriend };
}
