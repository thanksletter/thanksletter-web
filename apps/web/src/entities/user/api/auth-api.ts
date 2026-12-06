import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';

import type { UserProfile } from '../model/user-profile';

type AuthorizationUrl = { authorizationUrl: string };

export async function requestLoginUrl() {
  const payload = await http.get('/api/auth/login').json<Payload<AuthorizationUrl>>();
  return readData(payload).authorizationUrl;
}

export async function fetchMe() {
  return readData(await http.get('/api/users/me').json<Payload<UserProfile>>());
}

export async function logoutSession() {
  await http.post('/api/auth/logout');
}

export async function withdrawUser() {
  await http.delete('/api/users/me');
}
