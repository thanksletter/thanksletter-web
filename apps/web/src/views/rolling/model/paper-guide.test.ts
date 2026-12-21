import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { RollingNote } from '@/entities/rolling-paper';
import { saveUser, type UserProfile } from '@/entities/user';
import { http } from '@/shared/api/api-client';

import { COACH_KEY, WELCOME_KEY } from './constants';
import { isGuideSeen, markGuideSeen, showsCoachAfterWelcome, syncGuideSeen } from './paper-guide';
import { readFlag, writeFlag } from './paper-texts';

vi.mock('@/shared/api/api-client', () => ({ http: { put: vi.fn() } }));

const put = vi.mocked(http.put);

function profileOf(userSeq: number, seen: Partial<UserProfile> = {}) {
  return { userSeq, ...seen } as UserProfile;
}

function guideRequests() {
  return put.mock.calls.filter(([path]) => path === '/api/users/settings/paper-guide');
}

describe('paper-guide', () => {
  beforeEach(() => {
    localStorage.clear();
    put.mockReset();
    put.mockResolvedValue(undefined as never);
  });

  it('브라우저에 기록이 없어도 계정에서 확인한 안내는 확인한 것으로 판단한다', () => {
    const profile = profileOf(1, { paperWelcomeSeen: true, paperCoachSeen: false });

    expect(isGuideSeen('WELCOME', profile)).toBe(true);
    expect(isGuideSeen('COACH', profile)).toBe(false);
  });

  it('안내를 닫으면 브라우저에 기록하고 계정에 한 번만 저장한다', () => {
    saveUser('민준', 2);
    const profile = profileOf(2, { paperCoachSeen: false });

    markGuideSeen('COACH', profile);
    markGuideSeen('COACH', profile);

    expect(readFlag(COACH_KEY)).toBe(true);
    expect(guideRequests()).toEqual([
      ['/api/users/settings/paper-guide', { json: { guide: 'COACH' } }],
    ]);
  });

  it('로그인하지 않았으면 브라우저에만 기록한다', () => {
    markGuideSeen('WELCOME');

    expect(readFlag(WELCOME_KEY)).toBe(true);
    expect(guideRequests()).toHaveLength(0);
  });

  it('계정에서 확인한 안내는 브라우저에도 기록한다', () => {
    saveUser('민준', 3);

    syncGuideSeen('WELCOME', profileOf(3, { paperWelcomeSeen: true }));

    expect(readFlag(WELCOME_KEY)).toBe(true);
    expect(guideRequests()).toHaveLength(0);
  });

  it('브라우저에서만 확인한 안내는 계정에 저장한다', () => {
    saveUser('민준', 4);
    writeFlag(WELCOME_KEY);

    syncGuideSeen('WELCOME', profileOf(4, { paperWelcomeSeen: false }));

    expect(guideRequests()).toEqual([
      ['/api/users/settings/paper-guide', { json: { guide: 'WELCOME' } }],
    ]);
  });

  it('서버가 확인 여부를 주지 않으면 계정에 저장하지 않는다', () => {
    saveUser('민준', 5);
    writeFlag(COACH_KEY);

    syncGuideSeen('COACH', profileOf(5));

    expect(guideRequests()).toHaveLength(0);
  });

  it('환영 안내를 닫으면 포스트잇 붙이기 안내를 확인하지 않았고 내 포스트잇이 없을 때만 이어서 보여 준다', () => {
    const mine = [{ mine: true }] as RollingNote[];
    const others = [{ mine: false }] as RollingNote[];

    expect(showsCoachAfterWelcome(profileOf(6), [])).toBe(true);
    expect(showsCoachAfterWelcome(profileOf(6), others)).toBe(true);
    expect(showsCoachAfterWelcome(profileOf(6), mine)).toBe(false);
    expect(showsCoachAfterWelcome(profileOf(6, { paperCoachSeen: true }), [])).toBe(false);
  });
});
