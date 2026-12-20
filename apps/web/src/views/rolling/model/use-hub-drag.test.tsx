import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MINE } from '@/entities/rolling-paper';

import { useHubDrag } from './use-hub-drag';

const KEYS = [MINE, 'first', 'second', 'third'];
const onDrop = vi.fn();
const onOpen = vi.fn<(key: string) => void>();

function Grid() {
  const { order, dragging, gridRef, handlers } = useHubDrag(KEYS, onDrop);
  return (
    <div data-testid="grid" data-active={dragging ?? ''} ref={gridRef} {...handlers}>
      {order.map((key) => (
        <button key={key} type="button" data-paper-key={key} onClick={() => onOpen(key)}>
          {key}
        </button>
      ))}
    </div>
  );
}

const card = (key: string) => screen.getByRole('button', { name: key });
const order = () => screen.getAllByRole('button').map((item) => item.textContent);

function press(key: string, pointerType = 'mouse') {
  fireEvent.pointerDown(card(key), {
    pointerId: 1,
    pointerType,
    button: 0,
    clientX: 0,
    clientY: 0,
  });
}

function moveTo(key: string, pointerType = 'mouse') {
  document.elementFromPoint = () => card(key);
  fireEvent.pointerMove(screen.getByTestId('grid'), {
    pointerId: 1,
    pointerType,
    clientX: 50,
    clientY: 0,
  });
}

const release = () => fireEvent.pointerUp(screen.getByTestId('grid'), { pointerId: 1 });

describe('useHubDrag', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    Element.prototype.setPointerCapture = vi.fn();
    render(<Grid />);
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('마우스로 끌어 놓으면 바뀐 순서를 전달하고 카드를 열지 않는다', () => {
    press('first');
    moveTo('third');
    expect(order()).toEqual([MINE, 'second', 'third', 'first']);
    release();
    fireEvent.click(card('first'));

    expect(onDrop).toHaveBeenCalledWith([MINE, 'second', 'third', 'first']);
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('끌지 않고 누르면 카드를 연다', () => {
    press('first');
    release();
    fireEvent.click(card('first'));

    expect(onDrop).not.toHaveBeenCalled();
    expect(onOpen).toHaveBeenCalledWith('first');
  });

  it('터치는 길게 눌러야 끌 수 있다', () => {
    press('first', 'touch');
    moveTo('second', 'touch');
    release();
    expect(onDrop).not.toHaveBeenCalled();

    press('first', 'touch');
    act(() => {
      vi.advanceTimersByTime(400);
    });
    moveTo('second', 'touch');
    release();
    expect(onDrop).toHaveBeenCalledWith([MINE, 'second', 'first', 'third']);
  });

  it('끌기가 취소되면 원래 순서로 되돌린다', () => {
    press('third');
    moveTo('first');
    fireEvent.pointerCancel(screen.getByTestId('grid'), { pointerId: 1 });

    expect(order()).toEqual(KEYS);
    expect(onDrop).not.toHaveBeenCalled();
  });

  it('내 롤링 페이퍼는 끌 수 없다', () => {
    press(MINE);
    moveTo('second');
    release();

    expect(order()).toEqual(KEYS);
    expect(onDrop).not.toHaveBeenCalled();
  });
});
