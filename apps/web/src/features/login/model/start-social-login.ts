import { markLoginPending, requestLoginUrl, type SocialProvider } from '@/entities/user';

export async function startSocialLogin(provider: SocialProvider) {
  const authorizationUrl = await requestLoginUrl(provider);
  markLoginPending();
  location.assign(authorizationUrl);
}
