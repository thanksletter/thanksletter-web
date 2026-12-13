'use client';

import { useState } from 'react';

import { type FriendsState, readPeople } from '@/entities/friend';

export function useFriendSearch(data: FriendsState) {
  const [query, setQuery] = useState('');
  const everyone = readPeople(data);
  const search = query.trim();
  const matches = everyone.filter((person) => !search || person.name.includes(search));
  return { query, setQuery, total: everyone.length, matches, none: everyone.length === 0 };
}
