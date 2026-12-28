import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';

import type { TermsCode } from '../model/terms';
import type { NotificationSettingType, PaperGuide, UserProfile } from '../model/user-profile';

export type SocialProvider = 'google' | 'kakao';

type AuthorizationUrl = { authorizationUrl: string };

const LOGIN_URL_PATHS: Record<SocialProvider, string> = {
  google: '/api/auth/login/google',
  kakao: '/api/auth/login',
};

export async function requestLoginUrl(provider: SocialProvider) {
  const payload = await http.get(LOGIN_URL_PATHS[provider]).json<Payload<AuthorizationUrl>>();
  return readData(payload).authorizationUrl;
}

export async function fetchMe() {
  return readData(await http.get('/api/users/me').json<Payload<UserProfile>>());
}

export async function logoutSession() {
  await http.post('/api/auth/logout');
}

export async function agreeTerms(termsCodes: readonly TermsCode[]) {
  await http.post('/api/users/me/terms-agreements', { json: { termsCodes } });
}

export async function cancelSignUp() {
  await http.delete('/api/users/me/signup');
}

export async function updateNickname(nickname: string) {
  await http.put('/api/users/settings/nickname', { json: { nickname } });
}

export async function updateStatusMessage(statusMessage: string) {
  await http.put('/api/users/settings/status-message', { json: { statusMessage } });
}

export async function updateNotification(type: NotificationSettingType, enabled: boolean) {
  await http.put('/api/users/settings/notification', { json: { type, enabled } });
}

export async function updateFriendListVisibility(friendListPublic: boolean) {
  await http.put('/api/users/settings/friend-list-visibility', { json: { friendListPublic } });
}

export async function updateInvitationAutoFriend(invitationAutoFriend: boolean) {
  await http.put('/api/users/settings/invitation-auto-friend', { json: { invitationAutoFriend } });
}

export async function updatePaperGuideSeen(guide: PaperGuide) {
  await http.put('/api/users/settings/paper-guide', { json: { guide } });
}

export async function withdrawUser() {
  await http.delete('/api/users/me');
}
