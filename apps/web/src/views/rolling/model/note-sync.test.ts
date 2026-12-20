import { describe, expect, it } from 'vitest';

import { noteMutationKey } from '@/entities/rolling-paper';

import { isNoteMutation, isNotesChanged, NOTES_CHANGED } from './note-sync';

describe('isNotesChanged', () => {
  it('포스트잇 변경 알림이면 참을 응답한다', () => {
    expect(isNotesChanged(NOTES_CHANGED)).toBe(true);
  });

  it('커서 위치나 다른 형식이면 거짓을 응답한다', () => {
    expect(isNotesChanged({ type: 'cursor', x: 0, y: 0, name: '서연' })).toBe(false);
    expect(isNotesChanged('notes')).toBe(false);
    expect(isNotesChanged(null)).toBe(false);
  });
});

describe('isNoteMutation', () => {
  it('포스트잇 변경 요청이면 참을 응답한다', () => {
    expect(isNoteMutation({ options: { mutationKey: [...noteMutationKey] } })).toBe(true);
  });

  it('키가 없거나 다른 요청이면 거짓을 응답한다', () => {
    expect(isNoteMutation({ options: {} })).toBe(false);
    expect(isNoteMutation({ options: { mutationKey: ['rolling-paper'] } })).toBe(false);
    expect(isNoteMutation({ options: { mutationKey: [...noteMutationKey, 'extra'] } })).toBe(false);
  });
});
