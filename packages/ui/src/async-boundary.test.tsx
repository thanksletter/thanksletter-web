import { QueryClient, QueryClientProvider, useSuspenseQuery } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AsyncBoundary } from './async-boundary';

afterEach(cleanup);

function renderWithQuery(ui: ReactNode) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

function Greeting({ load }: { load: () => Promise<string> }) {
  const { data } = useSuspenseQuery({ queryKey: ['greeting'], queryFn: load });
  return <p>{data}</p>;
}

describe('AsyncBoundary', () => {
  it('불러오는 동안 로딩 상태를 보여 주고, 끝나면 내용을 보여 준다', async () => {
    renderWithQuery(
      <AsyncBoundary>
        <Greeting load={() => Promise.resolve('안녕하세요')} />
      </AsyncBoundary>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('불러오는 중');
    expect(await screen.findByText('안녕하세요')).toBeInTheDocument();
  });

  it('실패하면 에러 화면을 보여 주고, 다시 시도하면 쿼리를 다시 실행한다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const load = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('실패'))
      .mockResolvedValueOnce('다시 불러왔어요');

    renderWithQuery(
      <AsyncBoundary>
        <Greeting load={load} />
      </AsyncBoundary>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('문제가 생겼어요');
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await screen.findByText('다시 불러왔어요')).toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('shouldCatch가 false인 에러는 바깥 경계로 넘긴다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    renderWithQuery(
      <AsyncBoundary errorFallback={() => <p>바깥 경계</p>}>
        <AsyncBoundary shouldCatch={() => false} errorFallback={() => <p>안쪽 경계</p>}>
          <Greeting load={() => Promise.reject(new Error('인증 필요'))} />
        </AsyncBoundary>
      </AsyncBoundary>,
    );

    expect(await screen.findByText('바깥 경계')).toBeInTheDocument();
    expect(screen.queryByText('안쪽 경계')).not.toBeInTheDocument();
  });
});
