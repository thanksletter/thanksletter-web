import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useSign } from './use-sign';

const setup = (userName = '가람') => renderHook(() => useSign('이전 서명', userName)).result;

describe('useSign', () => {
  it('완료를 누르지 않아도 편집 중인 서명을 현재 서명으로 사용한다', () => {
    const result = setup();

    act(() => result.current.startEdit());
    act(() => result.current.setValue(' 새 서명 '));

    expect(result.current.current).toBe('새 서명');
  });

  it('편집 중에 적용하면 편집을 끝내고 새 서명으로 변경한다', () => {
    const result = setup();

    act(() => result.current.startEdit());
    act(() => result.current.setValue('새 서명'));
    act(() => result.current.apply());

    expect(result.current).toMatchObject({ sign: '새 서명', editing: false });
  });

  it('편집하지 않을 때 적용하면 서명을 유지한다', () => {
    const result = setup();

    act(() => result.current.apply());

    expect(result.current.sign).toBe('이전 서명');
  });

  it('편집을 취소하면 이전 서명을 사용한다', () => {
    const result = setup();

    act(() => result.current.startEdit());
    act(() => result.current.setValue('새 서명'));
    act(() => result.current.cancel());

    expect(result.current.current).toBe('이전 서명');
  });

  it('서명을 비우면 닉네임을 10자로 줄여 사용한다', () => {
    const result = setup('가나다라마바사아자차카');

    act(() => result.current.startEdit());
    act(() => result.current.setValue(' '));
    act(() => result.current.apply());

    expect(result.current.sign).toBe('가나다라마바사아자차');
  });
});
