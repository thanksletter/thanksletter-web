import { useState } from 'react';

import { type RollingNote } from '@/entities/rolling-paper';
import { readUser } from '@/entities/user';

import { COACH_KEY, WELCOME_KEY } from './constants';
import { readFlag } from './paper-texts';

export function usePaperOverlays() {
  const [welcome, setWelcome] = useState(false);
  const [coach, setCoach] = useState(false);

  function syncOverlays(next: RollingNote[]) {
    const welcomeOn = next.length === 0 && !readFlag(WELCOME_KEY);
    setWelcome(welcomeOn);
    setCoach(
      !readFlag(COACH_KEY) && !welcomeOn && !next.some((note) => note.author === readUser().name),
    );
  }

  return { welcome, setWelcome, coach, setCoach, syncOverlays };
}
