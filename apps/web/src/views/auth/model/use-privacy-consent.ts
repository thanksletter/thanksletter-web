'use client';

import { useRef, useState } from 'react';

export function usePrivacyConsent(sendCode: () => void) {
  const agreed = useRef(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const request = () => {
    if (agreed.current) sendCode();
    else setPrivacyOpen(true);
  };

  const agreePrivacy = () => {
    agreed.current = true;
    setPrivacyOpen(false);
    sendCode();
  };

  return {
    privacyOpen,
    closePrivacy: () => setPrivacyOpen(false),
    agreePrivacy,
    request,
  };
}
