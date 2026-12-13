import type { AvatarTone } from '@thanksletter/ui';

import type { FriendRequest } from '@/entities/friend';

export const toTone = (value: number) => value as AvatarTone;

export const requestSub = (request: FriendRequest) => `${request.reason} · ${request.date}`;
