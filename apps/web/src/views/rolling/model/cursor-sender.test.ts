import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CURSOR_SEND_INTERVAL, CursorSender } from './cursor-sender';

describe('CursorSender', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('처음 움직이면 즉시 반올림한 위치와 이름을 보낸다', () => {
    const send = vi.fn();
    const sender = new CursorSender(send, '민준');

    sender.move({ x: 10.4, y: 20.6 });

    expect(send).toHaveBeenCalledWith({ type: 'cursor', x: 10, y: 21, name: '민준' });
  });

  it('전송 간격 안의 움직임은 마지막 위치만 모아서 보낸다', () => {
    const send = vi.fn();
    const sender = new CursorSender(send, '민준');

    sender.move({ x: 1, y: 1 });
    sender.move({ x: 2, y: 2 });
    sender.move({ x: 3, y: 3 });
    vi.advanceTimersByTime(CURSOR_SEND_INTERVAL);

    expect(send).toHaveBeenCalledTimes(2);
    expect(send).toHaveBeenLastCalledWith({ type: 'cursor', x: 3, y: 3, name: '민준' });
  });

  it('위치가 그대로면 다시 보내지 않는다', () => {
    const send = vi.fn();
    const sender = new CursorSender(send, '민준');

    sender.move({ x: 1, y: 1 });
    sender.move({ x: 1.2, y: 0.8 });
    vi.advanceTimersByTime(CURSOR_SEND_INTERVAL * 3);

    expect(send).toHaveBeenCalledOnce();
  });

  it('간격이 지난 뒤 움직이면 즉시 보낸다', () => {
    const send = vi.fn();
    const sender = new CursorSender(send, '민준');

    sender.move({ x: 1, y: 1 });
    vi.advanceTimersByTime(CURSOR_SEND_INTERVAL);
    sender.move({ x: 5, y: 5 });

    expect(send).toHaveBeenLastCalledWith({ type: 'cursor', x: 5, y: 5, name: '민준' });
  });

  it('도화지를 벗어나면 떠났다고 한 번만 알린다', () => {
    const send = vi.fn();
    const sender = new CursorSender(send, '민준');
    sender.move({ x: 1, y: 1 });

    sender.leave();
    sender.leave();

    expect(send).toHaveBeenLastCalledWith({ type: 'leave' });
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('보낸 위치가 없으면 떠났다고 알리지 않는다', () => {
    const send = vi.fn();

    new CursorSender(send, '민준').leave();

    expect(send).not.toHaveBeenCalled();
  });
});
