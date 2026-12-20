import { act, cleanup, fireEvent, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ToastProvider, useToast } from './toast';

function renderToast() {
  return renderHook(() => useToast(), { wrapper: ToastProvider }).result;
}

beforeEach(() => {
  vi.useFakeTimers();
  HTMLElement.prototype.showPopover = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('ToastProvider', () => {
  it('알림이 시간이 지나 사라지면 사라질 때 동작을 실행한다', () => {
    const onExpire = vi.fn();
    const toast = renderToast();

    act(() => toast.current.show('해제했어요', '되돌리기', vi.fn(), onExpire));
    expect(onExpire).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(10_000);
    });

    expect(onExpire).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('해제했어요')).not.toBeInTheDocument();
  });

  it('되돌리기를 누르면 되돌리기만 실행하고 사라질 때 동작은 실행하지 않는다', () => {
    const onAction = vi.fn();
    const onExpire = vi.fn();
    const toast = renderToast();

    act(() => toast.current.show('해제했어요', '되돌리기', onAction, onExpire));
    fireEvent.click(screen.getByText('되돌리기'));
    act(() => {
      vi.advanceTimersByTime(10_000);
    });

    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onExpire).not.toHaveBeenCalled();
  });

  it('되돌리기에서 띄운 새 알림은 닫히지 않는다', () => {
    const toast = renderToast();

    act(() => toast.current.show('해제했어요', '되돌리기', () => toast.current.show('되돌렸어요')));
    fireEvent.click(screen.getByText('되돌리기'));

    expect(screen.getByText('되돌렸어요')).toBeInTheDocument();
  });

  it('다른 알림이 뜨면 이전 알림의 사라질 때 동작을 바로 실행한다', () => {
    const onExpire = vi.fn();
    const toast = renderToast();

    act(() => toast.current.show('해제했어요', '되돌리기', vi.fn(), onExpire));
    act(() => toast.current.show('다른 알림'));

    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it('페이지를 떠나면 사라질 때 동작을 바로 실행한다', () => {
    const onExpire = vi.fn();
    const toast = renderToast();

    act(() => toast.current.show('해제했어요', '되돌리기', vi.fn(), onExpire));
    act(() => {
      window.dispatchEvent(new Event('pagehide'));
    });

    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it('되돌리기가 있는 알림은 10초 동안 보여 준다', () => {
    const toast = renderToast();

    act(() => toast.current.show('삭제했어요', '되돌리기', vi.fn()));
    act(() => {
      vi.advanceTimersByTime(9999);
    });
    expect(screen.getByText('되돌리기')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(screen.queryByText('되돌리기')).not.toBeInTheDocument();
  });

  it('되돌리기가 없는 알림은 5초 뒤에 사라진다', () => {
    const toast = renderToast();

    act(() => toast.current.show('저장했어요'));
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(screen.queryByText('저장했어요')).not.toBeInTheDocument();
  });
});
