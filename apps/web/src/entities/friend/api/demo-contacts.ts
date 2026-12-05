import { type Friend, type FriendsState } from '../model/friend';
import { readFriends } from './demo-friends';

export type Person = Friend & { joined: true };

export function readPeople(state: FriendsState = readFriends()): Person[] {
  return state.friends
    .map((friend) => ({ ...friend, joined: true as const }))
    .sort((left, right) => left.name.localeCompare(right.name, 'ko'));
}

export const findPersonByUid = (uid: string) =>
  readPeople().find((person) => person.uid === uid) ?? null;

export const remainingToday = 20;
