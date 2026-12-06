import { markLoginPending, requestLoginUrl } from '@/entities/user';

export async function startKakaoLogin() {
  const authorizationUrl = await requestLoginUrl();
  markLoginPending();
  location.assign(authorizationUrl);
}
