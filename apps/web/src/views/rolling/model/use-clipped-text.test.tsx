import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useClippedText } from './use-clipped-text';

function Text({ layout }: { layout: string }) {
  const { ref, clipped } = useClippedText<HTMLSpanElement>(layout);
  return <span ref={ref} data-clipped={clipped ? '' : undefined} />;
}

function measure(scrollHeight: number, clientHeight: number) {
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(scrollHeight);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(clientHeight);
}

describe('useClippedText', () => {
  afterEach(() => vi.restoreAllMocks());

  it('본문이 표시 높이를 넘으면 잘렸다고 표시한다', () => {
    measure(600, 248);

    const { container } = render(<Text layout="긴 글" />);

    expect(container.querySelector('span')).toHaveAttribute('data-clipped');
  });

  it('본문이 표시 높이 안에 들어오면 표시하지 않는다', () => {
    measure(48, 48);

    const { container } = render(<Text layout="짧은 글" />);

    expect(container.querySelector('span')).not.toHaveAttribute('data-clipped');
  });

  it('내용이 바뀌면 다시 잰다', () => {
    measure(48, 48);
    const { container, rerender } = render(<Text layout="짧은 글" />);

    measure(600, 248);
    rerender(<Text layout="긴 글" />);

    expect(container.querySelector('span')).toHaveAttribute('data-clipped');
  });

  it('숨겨져 있다가 표시되어 크기가 바뀌면 다시 잰다', () => {
    let notify: () => void = () => undefined;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          notify = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    measure(0, 0);
    const { container } = render(<Text layout="긴 글" />);

    measure(600, 248);
    act(() => notify());

    expect(container.querySelector('span')).toHaveAttribute('data-clipped');
    vi.unstubAllGlobals();
  });
});
