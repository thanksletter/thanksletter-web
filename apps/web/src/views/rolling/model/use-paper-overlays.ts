import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

import { type RollingNote } from '@/entities/rolling-paper';
import { isSignedIn, myProfileQuery } from '@/entities/user';

import { isGuideSeen, seenOnServer, type SharePrompt, syncGuideSeen } from './paper-guide';

export function usePaperOverlays() {
  const [welcome, setWelcome] = useState(false);
  const [coach, setCoach] = useState(false);
  const [sharePrompt, setSharePrompt] = useState<SharePrompt | null>(null);
  const { data: profile } = useQuery({ ...myProfileQuery(), enabled: isSignedIn() });
  const profileRef = useRef(profile);

  useEffect(() => {
    profileRef.current = profile;
    if (!profile) return;
    syncGuideSeen('WELCOME', profile);
    syncGuideSeen('COACH', profile);
    syncGuideSeen('SHARE', profile);
  }, [profile]);

  function syncOverlays(next: RollingNote[]) {
    const current = profileRef.current;
    const welcomeOn = next.length === 0 && !isGuideSeen('WELCOME', current);
    setWelcome(welcomeOn);
    setCoach(!isGuideSeen('COACH', current) && !welcomeOn && !next.some((note) => note.mine));
  }

  return {
    welcome: welcome && !seenOnServer(profile, 'WELCOME'),
    setWelcome,
    coach: coach && !seenOnServer(profile, 'COACH'),
    setCoach,
    sharePrompt: seenOnServer(profile, 'SHARE') ? null : sharePrompt,
    setSharePrompt,
    syncOverlays,
    profile,
  };
}
