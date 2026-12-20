import { useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useEffect, useMemo, useReducer, useRef, useState } from 'react';

import { friendKeys, onFriendsChange, readFriends } from '@/entities/friend';
import { readUserSeq } from '@/entities/user';
import { requestMember } from '@/features/send-friend-request';

import type { PresenceMember } from './paper-presence';

export type MemberFriendStatus = 'none' | 'member' | 'requested';

const USER_SEQ = /^\d+$/;

export function useMemberFriends(notify: (text: string) => void) {
  const queryClient = useQueryClient();
  const [version, refresh] = useReducer((value: number) => value + 1, 0);
  const working = useRef(new Set<string>());
  const [busyIds, setBusyIds] = useState<string[]>([]);

  useEffect(() => {
    const stop = onFriendsChange(refresh);
    window.addEventListener('storage', refresh);
    return () => {
      stop();
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const known = useMemo(() => {
    const state = version >= 0 ? readFriends() : null;
    return {
      friends: new Set(state?.friends.map((friend) => friend.uid)),
      sent: new Set(state?.sent.map((request) => request.uid)),
    };
  }, [version]);

  function statusOf(member: PresenceMember): MemberFriendStatus {
    if (member.me || !USER_SEQ.test(member.id) || known.friends.has(member.id)) return 'none';
    return known.sent.has(member.id) ? 'requested' : 'member';
  }

  async function request({ id, name, tone }: PresenceMember) {
    if (working.current.has(id)) return;
    working.current.add(id);
    setBusyIds([...working.current]);
    try {
      notify(await requestMember({ uid: id, name, tone }));
      void queryClient.invalidateQueries({ queryKey: friendKeys.noteRecipients(readUserSeq()) });
    } catch (error) {
      notify(readErrorMessage(error));
    } finally {
      working.current.delete(id);
      setBusyIds([...working.current]);
    }
  }

  return {
    statusOf,
    busy: (id: string) => busyIds.includes(id),
    request: (member: PresenceMember) => void request(member),
  };
}

export type MemberFriends = ReturnType<typeof useMemberFriends>;
