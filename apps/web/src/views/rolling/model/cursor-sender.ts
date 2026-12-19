import type { CursorStyle } from './cursor-style';

export type CursorPoint = { x: number; y: number };

export type CursorIdentity = CursorStyle & { name: string };

type CursorSpot = { x: number | null; y: number | null };

export type CursorPayload =
  | (CursorIdentity & CursorSpot & { type: 'hello'; ask: boolean })
  | (CursorIdentity & { type: 'cursor'; x: number; y: number })
  | { type: 'leave' }
  | { type: 'bye' };

export const CURSOR_SEND_INTERVAL = 100;

const samePoint = (left: CursorPoint | null, right: CursorPoint | null) =>
  left !== null && right !== null && left.x === right.x && left.y === right.y;

export class CursorSender {
  private pending: CursorPoint | null = null;
  private sent: CursorPoint | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly send: (payload: CursorPayload) => void,
    private readonly identity: () => CursorIdentity,
  ) {}

  hello(ask = false) {
    const spot = this.sent ?? { x: null, y: null };
    this.send({ type: 'hello', ask, ...spot, ...this.identity() });
  }

  restyle() {
    this.hello();
  }

  move(point: CursorPoint) {
    this.pending = { x: Math.round(point.x), y: Math.round(point.y) };
    if (this.timer === undefined) this.flush();
  }

  leave() {
    this.stop();
    this.pending = null;
    if (this.sent === null) return;
    this.sent = null;
    this.send({ type: 'leave' });
  }

  bye() {
    this.stop();
    this.pending = null;
    this.sent = null;
    this.send({ type: 'bye' });
  }

  stop() {
    clearTimeout(this.timer);
    this.timer = undefined;
  }

  private flush() {
    const point = this.pending;
    this.pending = null;
    if (point === null || samePoint(point, this.sent)) {
      this.timer = undefined;
      return;
    }
    this.sent = point;
    this.send({ type: 'cursor', ...point, ...this.identity() });
    this.timer = setTimeout(() => this.flush(), CURSOR_SEND_INTERVAL);
  }
}
