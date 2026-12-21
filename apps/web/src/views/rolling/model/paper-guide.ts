import type { RollingNote } from '@/entities/rolling-paper';
import {
  isSignedIn,
  type PaperGuide,
  readUserSeq,
  updatePaperGuideSeen,
  type UserProfile,
} from '@/entities/user';

import { COACH_KEY, WELCOME_KEY } from './constants';
import { readFlag, writeFlag } from './paper-texts';

const KEYS: Record<PaperGuide, string> = { WELCOME: WELCOME_KEY, COACH: COACH_KEY };
const FIELDS = { WELCOME: 'paperWelcomeSeen', COACH: 'paperCoachSeen' } as const;
const sent = new Set<string>();

export const seenOnServer = (profile: UserProfile | undefined, guide: PaperGuide) =>
  profile?.[FIELDS[guide]] === true;

export function guideFlagKey(guide: PaperGuide) {
  const userSeq = readUserSeq();
  return userSeq === undefined ? KEYS[guide] : `${KEYS[guide]}.${userSeq}`;
}

export const isGuideSeen = (guide: PaperGuide, profile: UserProfile | undefined) =>
  readFlag(guideFlagKey(guide)) || seenOnServer(profile, guide);

function sendSeen(guide: PaperGuide, profile?: UserProfile) {
  if (!isSignedIn() || seenOnServer(profile, guide)) return;
  const key = `${profile?.userSeq ?? ''}:${guide}`;
  if (sent.has(key)) return;
  sent.add(key);
  updatePaperGuideSeen(guide).catch(() => sent.delete(key));
}

export function markGuideSeen(guide: PaperGuide, profile?: UserProfile) {
  writeFlag(guideFlagKey(guide));
  sendSeen(guide, profile);
}

export function syncGuideSeen(guide: PaperGuide, profile: UserProfile) {
  if (profile[FIELDS[guide]] === undefined || readUserSeq() !== profile.userSeq) return;
  const key = guideFlagKey(guide);
  if (seenOnServer(profile, guide)) writeFlag(key);
  else if (readFlag(key)) sendSeen(guide, profile);
}

const showsCoachAfterWelcome = (profile: UserProfile | undefined, notes: RollingNote[]) =>
  !isGuideSeen('COACH', profile) && !notes.some((note) => note.mine);

interface WelcomeState {
  profile: UserProfile | undefined;
  notes: RollingNote[];
  setWelcome: (on: boolean) => void;
  setCoach: (on: boolean) => void;
}

export function closeWelcomeGuide(state: WelcomeState) {
  markGuideSeen('WELCOME', state.profile);
  state.setWelcome(false);
  if (showsCoachAfterWelcome(state.profile, state.notes)) state.setCoach(true);
}
