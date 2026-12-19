import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CURSOR_SEND_INTERVAL, CursorSender } from './cursor-sender';

const ME = { name: '민준', shape: 'star', tone: 3 } as const;
const identity = () => ME;

describe('CursorSender', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('처음 움직이면 즉시 반올림한 위치와 이름을 보낸다', () => {
    const send = vi.fn();
    const sender = new CursorSender(send, identity);

    sender.move({ x: 10.4, y: 20.6 });

    expect(send).toHaveBeenCalledWith({ type: 'cursor', x: 10, y: 21, ...ME });
  });

  it('전송 간격 안의 움직임은 마지막 위치만 모아서 보낸다', () => {
    const send = vi.fn();
    const sender = new CursorSender(send, identity);

    sender.move({ x: 1, y: 1 });
    sender.move({ x: 2, y: 2 });
    sender.move({ x: 3, y: 3 });
    vi.advanceTimersByTime(CURSOR_SEND_INTERVAL);

    expect(send).toHaveBeenCalledTimes(2);
    expect(send).toHaveBeenLastCalledWith({ type: 'cursor', x: 3, y: 3, ...ME });
  });

  it('위치가 그대로면 다시 보내지 않는다', () => {
    const send = vi.fn();
    const sender = new CursorSender(send, identity);

    sender.move({ x: 1, y: 1 });
    sender.move({ x: 1.2, y: 0.8 });
    vi.advanceTimersByTime(CURSOR_SEND_INTERVAL * 3);

    expect(send).toHaveBeenCalledOnce();
  });

  it('간격이 지난 뒤 움직이면 즉시 보낸다', () => {
    const send = vi.fn();
    const sender = new CursorSender(send, identity);

    sender.move({ x: 1, y: 1 });
    vi.advanceTimersByTime(CURSOR_SEND_INTERVAL);
    sender.move({ x: 5, y: 5 });

    expect(send).toHaveBeenLastCalledWith({ type: 'cursor', x: 5, y: 5, ...ME });
  });

  it('도화지를 벗어나면 떠났다고 한 번만 알린다', () => {
    const send = vi.fn();
    const sender = new CursorSender(send, identity);
    sender.move({ x: 1, y: 1 });

    sender.leave();
    sender.leave();

    expect(send).toHaveBeenLastCalledWith({ type: 'leave' });
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('보낸 위치가 없으면 떠났다고 알리지 않는다', () => {
    const send = vi.fn();

    new CursorSender(send, identity).leave();

    expect(send).not.toHaveBeenCalled();
  });

  it('접속을 알릴 때 이름, 모양, 색과 위치 없음을 보낸다', () => {
    const send = vi.fn();

    new CursorSender(send, identity).hello(true);

    expect(send).toHaveBeenCalledWith({ type: 'hello', ask: true, x: null, y: null, ...ME });
  });

  it('도화지를 벗어난 뒤 접속을 알리면 위치 없음을 보낸다', () => {
    const send = vi.fn();
    const sender = new CursorSender(send, identity);
    sender.move({ x: 4, y: 5 });
    sender.leave();

    sender.hello();

    expect(send).toHaveBeenLastCalledWith({ type: 'hello', ask: false, x: null, y: null, ...ME });
  });

  it('모양이나 색을 바꾸면 마지막 위치와 함께 접속을 다시 알린다', () => {
    const send = vi.fn();
    let current: { name: string; shape: 'star' | 'heart'; tone: number } = { ...ME };
    const sender = new CursorSender(send, () => current);
    sender.move({ x: 4, y: 5 });

    current = { ...ME, shape: 'heart', tone: 7 };
    sender.restyle();

    expect(send).toHaveBeenNthCalledWith(2, { type: 'hello', ask: false, x: 4, y: 5, ...current });
  });

  it('모양을 바꾸면 접속 알림 하나만 보낸다', () => {
    const send = vi.fn();

    new CursorSender(send, identity).restyle();

    expect(send).toHaveBeenCalledOnce();
  });

  it('화면을 닫으면 나갔다고 알리고 대기 중인 전송을 멈춘다', () => {
    const send = vi.fn();
    const sender = new CursorSender(send, identity);
    sender.move({ x: 1, y: 1 });
    sender.move({ x: 2, y: 2 });

    sender.bye();
    vi.advanceTimersByTime(CURSOR_SEND_INTERVAL);

    expect(send).toHaveBeenLastCalledWith({ type: 'bye' });
    expect(send).toHaveBeenCalledTimes(2);
  });
});
