import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const replace = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));

async function enter() {
  vi.resetModules();
  const { EntryGuard } = await import('./entry-guard');
  render(<EntryGuard />);
  cleanup();
}

describe('EntryGuard', () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => history.replaceState(null, '', '/'));

  it('공유 링크로 들어온 뒤 주소가 바뀌어도 새로고침하면 화면을 유지한다', async () => {
    history.replaceState(null, '', '/rolling?link=token');
    await enter();
    history.replaceState(history.state, '', '/rolling?of=paper');

    await enter();

    expect(replace).not.toHaveBeenCalled();
  });

  it('공유 링크가 아닌 주소로 바로 들어오면 랜딩으로 이동한다', async () => {
    history.replaceState(null, '', '/rolling?of=paper');

    await enter();

    expect(replace).toHaveBeenCalledWith('/');
  });
});
