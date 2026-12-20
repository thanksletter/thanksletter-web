'use client';

import { useQueryClient } from '@tanstack/react-query';
import { readErrorMessage, readErrorStatus } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useRef, useState } from 'react';

import {
  acceptFriendRequest,
  block,
  blockUser,
  declineFriendRequest,
  type FriendRequest,
  type FriendsState,
  holdChange,
  newFriendsMessage,
  readFriends,
  requestChange,
  saveFriends,
  settleChange,
  syncFriends,
  undoChange,
} from '@/entities/friend';
import { noteKeys } from '@/entities/letter';
import { readUserId, readUserSeq } from '@/entities/user';

const HANDLED_STATUSES = [404, 409];

const isHandled = (error: unknown) => HANDLED_STATUSES.includes(readErrorStatus(error) ?? 0);

type AnswerRequestOptions = {
  notify: (message: string) => void;
  onRequestsEmpty: () => void;
};

function withoutRequest(target: FriendRequest) {
  const next = readFriends();
  const index = next.requests.findIndex((item) => item.id === target.id);
  next.requests = next.requests.filter((item) => item.id !== target.id);
  return { next, index };
}

function restoreRequest(target: FriendRequest, index: number, change: string) {
  undoChange(change);
  const current = readFriends();
  if (current.requests.some((item) => item.id === target.id)) return;
  current.requests.splice(Math.max(index, 0), 0, target);
  saveFriends(current);
}

export function useAnswerRequest({ notify, onRequestsEmpty }: AnswerRequestOptions) {
  const toast = useToast();
  const client = useQueryClient();
  const working = useRef(new Set<string>());
  const [busyIds, setBusyIds] = useState<string[]>([]);

  const saveRequests = (next: FriendsState) => {
    saveFriends(next);
    if (next.requests.length === 0) onRequestsEmpty();
  };

  const lock = async (target: FriendRequest, run: () => Promise<void>) => {
    if (working.current.has(target.id)) return;
    working.current.add(target.id);
    setBusyIds([...working.current]);
    try {
      await run();
    } finally {
      working.current.delete(target.id);
      setBusyIds([...working.current]);
    }
  };

  const resync = async (error: unknown) => {
    const joined = await syncFriends(readUserSeq()).catch(() => []);
    toast.show(newFriendsMessage(joined) ?? readErrorMessage(error));
    if (readFriends().requests.length === 0) onRequestsEmpty();
  };

  const fail = async (error: unknown) => {
    if (isHandled(error)) await resync(error);
    else toast.show(readErrorMessage(error));
  };

  const accept = async (target: FriendRequest) => {
    try {
      await acceptFriendRequest(target.id);
    } catch (error) {
      await fail(error);
      return;
    }
    const { next } = withoutRequest(target);
    next.friends = next.friends.filter((friend) => friend.id !== target.uid);
    next.friends.unshift({
      id: target.uid,
      name: target.name,
      uid: target.uid,
      tone: target.tone,
      photo: target.photo,
      sub: '방금 친구가 됐어요',
    });
    saveRequests(next);
    notify(`${target.name} 님과 친구가 됐어요.`);
  };

  const commitReject = async (target: FriendRequest, index: number, change: string) => {
    try {
      await declineFriendRequest(target.id);
      settleChange(change);
    } catch (error) {
      if (isHandled(error)) settleChange(change);
      else restoreRequest(target, index, change);
      await fail(error);
    }
  };

  const reject = (target: FriendRequest) => {
    if (working.current.has(target.id)) return;
    const change = requestChange(target.id);
    holdChange(change);
    const { next, index } = withoutRequest(target);
    saveRequests(next);
    toast.show(
      `${target.name} 님의 요청을 거절했어요.`,
      '되돌리기',
      () => restoreRequest(target, index, change),
      () => void commitReject(target, index, change),
    );
  };

  const blockRequest = async (target: FriendRequest) => {
    try {
      await blockUser(target.uid);
    } catch (error) {
      await fail(error);
      return;
    }
    saveRequests(withoutRequest(target).next);
    block({ id: target.uid, name: target.name, uid: target.uid, date: '오늘' });
    void client.resetQueries({ queryKey: noteKeys.user(readUserId()) });
    notify(`${target.name} 님을 차단했어요. 더 이상 친구 요청을 받지 않아요.`);
  };

  return {
    busy: (requestId: string) => busyIds.includes(requestId),
    accept: (target: FriendRequest) => void lock(target, () => accept(target)),
    reject,
    blockRequest: (target: FriendRequest) => void lock(target, () => blockRequest(target)),
  };
}
