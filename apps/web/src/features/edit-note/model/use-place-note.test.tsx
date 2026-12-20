import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { RollingNote } from '@/entities/rolling-paper';

import { placeNote } from './edit-note';
import { usePlaceNote } from './use-place-note';

vi.mock('./edit-note', () => ({ placeNote: vi.fn() }));

const note = (x: number) => ({ id: 'note', x, y: 0 }) as RollingNote;

describe('usePlaceNote', () => {
  it('앞선 배치 저장이 끝난 뒤 다음 배치를 저장한다', async () => {
    let finish: () => void = () => undefined;
    vi.mocked(placeNote)
      .mockReturnValueOnce(new Promise<void>((resolve) => (finish = resolve)))
      .mockResolvedValue(undefined);
    const client = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => usePlaceNote(), { wrapper });

    act(() => {
      result.current.mutate({ paperKey: 'paper', before: note(0), note: note(10) });
      result.current.mutate({ paperKey: 'paper', before: note(10), note: note(20) });
    });
    await waitFor(() => expect(placeNote).toHaveBeenCalledTimes(1));

    await act(async () => {
      finish();
      await Promise.resolve();
    });

    await waitFor(() => expect(placeNote).toHaveBeenCalledTimes(2));
    expect(vi.mocked(placeNote).mock.calls[1]?.[1]).toEqual(note(20));
  });
});
