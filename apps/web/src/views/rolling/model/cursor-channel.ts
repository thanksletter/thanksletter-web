export type CursorMessage = { userSeq: number; payload: unknown };

type CursorChannelHandlers = {
  onMessage: (message: CursorMessage) => void;
  onRejected?: () => void;
  onOpen: () => void;
  onConnectFailed: () => void;
};

type SocketFactory = (url: string) => WebSocket;

const NORMAL_CLOSURE = 1000;
const POLICY_VIOLATION = 1008;
const BASE_DELAY = 500;
const MAX_DELAY = 10_000;
const MAX_DELAY_ATTEMPT = Math.ceil(Math.log2(MAX_DELAY / BASE_DELAY));

export const cursorChannelUrl = (origin: string, paperId: string) =>
  `${origin.replace(/^http/, 'ws')}/api/rolling-papers/${encodeURIComponent(paperId)}/cursors`;

export const reconnectDelay = (attempt: number, random: () => number) =>
  Math.min(MAX_DELAY, BASE_DELAY * 2 ** attempt) * (0.5 + random() / 2);

export function parseCursorMessage(data: unknown): CursorMessage | null {
  if (typeof data !== 'string') return null;
  try {
    const message: unknown = JSON.parse(data);
    if (typeof message !== 'object' || message === null) return null;
    const { userSeq, payload } = message as Record<string, unknown>;
    return typeof userSeq === 'number' ? { userSeq, payload } : null;
  } catch {
    return null;
  }
}

export class CursorChannel {
  private socket: WebSocket | null = null;
  private attempt = 0;
  private retryTimer: ReturnType<typeof setTimeout> | undefined;
  private stopped = false;

  constructor(
    private readonly url: string,
    private readonly handlers: CursorChannelHandlers,
    private readonly create: SocketFactory = (url) => new WebSocket(url),
    private readonly random: () => number = Math.random,
  ) {}

  open() {
    this.stopped = false;
    this.connect();
  }

  send(payload: unknown) {
    if (this.socket?.readyState !== WebSocket.OPEN) return;
    this.socket.send(JSON.stringify(payload));
  }

  resume() {
    if (!this.stopped && !this.socket) this.retry();
  }

  close() {
    this.stopped = true;
    clearTimeout(this.retryTimer);
    const socket = this.socket;
    this.socket = null;
    socket?.close(NORMAL_CLOSURE);
  }

  private connect() {
    const socket = this.create(this.url);
    this.socket = socket;
    let opened = false;
    socket.addEventListener('open', () => {
      opened = true;
      this.handlers.onOpen();
      this.attempt = 0;
    });
    socket.addEventListener('message', (event: MessageEvent) => {
      const message = parseCursorMessage(event.data);
      if (message) this.handlers.onMessage(message);
    });
    socket.addEventListener('close', (event: CloseEvent) => {
      if (this.socket !== socket) return;
      if (event.code === POLICY_VIOLATION) this.handlers.onRejected?.();
      this.socket = null;
      if (this.stopped || event.code === POLICY_VIOLATION) return;
      if (!opened) this.handlers.onConnectFailed();
      this.retry();
    });
  }

  private retry() {
    const delay = reconnectDelay(this.attempt, this.random);
    this.attempt = Math.min(this.attempt + 1, MAX_DELAY_ATTEMPT);
    this.retryTimer = setTimeout(() => this.connect(), delay);
  }
}
