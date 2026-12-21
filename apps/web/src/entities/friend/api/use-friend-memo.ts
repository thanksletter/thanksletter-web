import { useSyncExternalStore } from 'react';

import { onFriendsChange } from './demo-friends';
import { readMemo } from './demo-memos';

export function useFriendMemo(id: string) {
  return useSyncExternalStore(
    onFriendsChange,
    () => (id ? readMemo(id) : ''),
    () => '',
  );
}
