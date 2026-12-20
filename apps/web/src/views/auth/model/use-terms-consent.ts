'use client';

import { useRouter } from 'next/navigation';

import { syncFriends } from '@/entities/friend';
import { fetchMe, markLoginPending } from '@/entities/user';
import { useAgreeTerms } from '@/features/agree-terms';
import { useCancelSignUp } from '@/features/cancel-sign-up';
import { signIn } from '@/features/login';
import { routes } from '@/shared/config/routes';

export function useTermsConsent() {
  const router = useRouter();

  const enterWelcome = async () => {
    const profile = await fetchMe();
    signIn(profile.nickname, false, profile.userSeq);
    void syncFriends().catch(() => undefined);
    router.replace(routes.welcome);
  };

  const agreement = useAgreeTerms(() =>
    enterWelcome().catch(() => {
      markLoginPending();
      location.replace(routes.home);
    }),
  );
  const cancellation = useCancelSignUp();
  const deciding = agreement.pending || cancellation.pending;

  return {
    agree: () => {
      if (!deciding) agreement.agree();
    },
    decline: () => {
      if (!deciding) cancellation.cancel();
    },
  };
}
