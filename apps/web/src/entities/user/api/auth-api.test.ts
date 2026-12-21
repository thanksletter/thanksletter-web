import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';
import { markServerFields } from '@/shared/lib/server-fields';

import { REQUIRED_TERMS_CODES } from '../model/terms';
import { agreeTerms, cancelSignUp, fetchMe, updateNickname, updateNotification } from './auth-api';
import { readStatus, saveServerStatus } from './demo-settings';
import { saveUser } from './demo-user';

vi.mock('@/shared/api/api-client', () => ({
  http: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

describe('auth-api', () => {
  beforeEach(() => {
    vi.mocked(http.post).mockReset();
    vi.mocked(http.delete).mockReset();
  });

  it('약관 동의는 동의한 약관 코드 목록을 보낸다.', async () => {
    await agreeTerms(REQUIRED_TERMS_CODES);

    expect(http.post).toHaveBeenCalledWith('/api/users/me/terms-agreements', {
      json: { termsCodes: ['SERVICE', 'PRIVACY'] },
    });
  });

  it('이름 수정은 닉네임 변경을 요청한다.', async () => {
    await updateNickname('가람');

    expect(http.put).toHaveBeenCalledWith('/api/users/settings/nickname', {
      json: { nickname: '가람' },
    });
  });

  it('알림 설정은 알림 종류와 수신 여부를 보낸다.', async () => {
    await updateNotification('NOTE_RECEIVED', false);

    expect(http.put).toHaveBeenCalledWith('/api/users/settings/notification', {
      json: { type: 'NOTE_RECEIVED', enabled: false },
    });
  });

  it('가입 취소는 내 가입 정보 삭제를 요청한다.', async () => {
    await cancelSignUp();

    expect(http.delete).toHaveBeenCalledWith('/api/users/me/signup');
  });

  it('내 정보를 다시 조회하면 다른 화면이 읽는 상태 메시지도 새 값으로 바꾼다.', async () => {
    localStorage.clear();
    saveUser('가람', 1);
    markServerFields(true);
    saveServerStatus('이전 상태');
    vi.mocked(http.get).mockReturnValue({
      json: () =>
        Promise.resolve({ code: 200, message: '', data: { userSeq: 1, statusMessage: '새 상태' } }),
    } as never);

    await fetchMe();

    expect(readStatus()).toBe('새 상태');
  });
});
