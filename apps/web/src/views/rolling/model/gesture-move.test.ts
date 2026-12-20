import { describe, expect, it } from 'vitest';

import type { RollingNote } from '@/entities/rolling-paper';

import { moveGesture } from './gesture-move';
import { PaperCamera } from './paper-camera';
import type { PointerGesture } from './viewport-gesture';

const BOX = { x: 1000, y: 1000, width: 200, height: 200 };

function cornersOf(note: typeof BOX, tilt: number) {
  const radian = (tilt * Math.PI) / 180;
  const centerX = note.x + note.width / 2;
  const centerY = note.y + note.height / 2;
  const offsetX = (note.width * Math.cos(radian) - note.height * Math.sin(radian)) / 2;
  const offsetY = (note.width * Math.sin(radian) + note.height * Math.cos(radian)) / 2;
  return {
    handle: [centerX + offsetX, centerY + offsetY],
    opposite: [centerX - offsetX, centerY - offsetY],
  };
}

function resize(tilt: number, deltaX: number, deltaY: number) {
  const note = { id: 'note', tilt, ...BOX } as RollingNote & typeof BOX;
  const gesture: PointerGesture = {
    type: 'resize',
    note,
    node: null,
    target: document.createElement('span'),
    startX: 0,
    startY: 0,
    originX: BOX.x,
    originY: BOX.y,
    width: BOX.width,
    height: BOX.height,
    moved: true,
  };
  const point = { clientX: deltaX, clientY: deltaY, shiftKey: false };
  moveGesture(gesture, point, deltaX, deltaY, new PaperCamera());
  return note;
}

function shownNode(height: number) {
  const node = document.createElement('div');
  Object.defineProperty(node, 'offsetHeight', { value: height });
  return node;
}

describe('moveGesture', () => {
  it('회전하지 않은 포스트잇은 위치를 유지하고 크기만 변경한다', () => {
    expect(resize(0, 40, 20)).toMatchObject({ x: 1000, y: 1000, width: 240, height: 220 });
  });

  it.each([30, 90, -135])('%i도 회전한 포스트잇의 손잡이가 포인터를 따라간다', (tilt) => {
    const before = cornersOf(BOX, tilt);

    const after = cornersOf(resize(tilt, 12, 30), tilt);

    expect(after.handle[0]).toBeCloseTo((before.handle[0] ?? 0) + 12);
    expect(after.handle[1]).toBeCloseTo((before.handle[1] ?? 0) + 30);
    expect(after.opposite[0]).toBeCloseTo(before.opposite[0] ?? 0);
    expect(after.opposite[1]).toBeCloseTo(before.opposite[1] ?? 0);
  });

  it('도화지 오른쪽 끝의 좁은 포스트잇은 높이만 바꿔도 위치를 유지한다', () => {
    const note = { id: 'note', tilt: 0, x: 19840, y: 1000, width: 160, height: 140 } as RollingNote;
    const gesture: PointerGesture = {
      type: 'resize',
      note,
      node: null,
      target: document.createElement('span'),
      startX: 0,
      startY: 0,
      originX: 19840,
      originY: 1000,
      width: 160,
      height: 140,
      moved: true,
    };

    moveGesture(gesture, { clientX: 0, clientY: 30, shiftKey: false }, 0, 30, new PaperCamera());

    expect(note).toMatchObject({ x: 19840, y: 1000, width: 160, height: 170 });
  });

  it('본문 때문에 늘어난 회전 포스트잇은 보이는 높이가 그대로면 위치를 유지한다', () => {
    const note = {
      id: 'note',
      tilt: 180,
      x: 1000,
      y: 1000,
      width: 220,
      height: 140,
    } as RollingNote;
    const gesture: PointerGesture = {
      type: 'resize',
      note,
      node: shownNode(300),
      target: document.createElement('span'),
      startX: 0,
      startY: 0,
      originX: 1000,
      originY: 1000,
      width: 220,
      height: 140,
      shownHeight: 300,
      moved: true,
    };

    moveGesture(gesture, { clientX: 0, clientY: -40, shiftKey: false }, 0, -40, new PaperCamera());

    expect(note).toMatchObject({ x: 1000, y: 1000, height: 180 });
  });

  it.each([
    [180, 1000, -300, 1000],
    [0, 13800, 0, 13800],
  ])('글씨만 포스트잇은 %i도에서 크기를 바꿔도 위치를 유지한다', (tilt, y, deltaY, expected) => {
    const note = { id: 'note', style: 'text', tilt, x: 1000, y, width: 220, height: 560 };
    const gesture: PointerGesture = {
      type: 'resize',
      note: note as RollingNote,
      node: shownNode(60),
      target: document.createElement('span'),
      startX: 0,
      startY: 0,
      originX: 1000,
      originY: y,
      width: 220,
      height: 560,
      shownHeight: 60,
      moved: true,
    };

    moveGesture(
      gesture,
      { clientX: 40, clientY: deltaY, shiftKey: false },
      40,
      deltaY,
      new PaperCamera(),
    );

    expect(note.y).toBeCloseTo(expected);
  });

  it('폭을 늘려 본문 줄이 줄어든 만큼 보이는 높이 변화로 위치를 보정한다', () => {
    const node = document.createElement('div');
    let shown = 300;
    Object.defineProperty(node, 'offsetHeight', { get: () => shown });
    const note = { id: 'note', tilt: 90, x: 1000, y: 1000, width: 220, height: 140 } as RollingNote;
    const gesture: PointerGesture = {
      type: 'resize',
      note,
      node,
      target: document.createElement('span'),
      startX: 0,
      startY: 0,
      originX: 1000,
      originY: 1000,
      width: 220,
      height: 140,
      shownHeight: 300,
      moved: true,
    };
    node.style.setProperty = (name: string, value: string | null) => {
      if (name === '--note-w') shown = value === '320px' ? 200 : 300;
    };

    moveGesture(gesture, { clientX: 0, clientY: 100, shiftKey: false }, 0, 100, new PaperCamera());

    expect(note.width).toBeCloseTo(320);
    expect(note.x).toBeCloseTo(1000);
    expect(note.y).toBeCloseTo(1100);
  });
});
