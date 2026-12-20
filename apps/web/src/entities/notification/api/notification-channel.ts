import type { Notification } from '../model/notification';

type NotificationChannelHandlers = {
  onNotification: (notification: Notification) => void;
  onReconnect: () => void;
  onConnectFailed: () => void;
  onReady: () => void;
};

type SocketFactory = (url: string) => WebSocket;

const NORMAL_CLOSURE = 1000;
const POLICY_VIOLATION = 1008;
const BASE_DELAY = 1_000;
const MAX_DELAY = 30_000;
const MAX_DELAY_ATTEMPT = Math.ceil(Math.log2(MAX_DELAY / BASE_DELAY));
const NOTIFICATION_CREATED = 'NOTIFICATION_CREATED';
const CONNECTION_READY = 'CONNECTION_READY';

export const notificationChannelUrl = (origin: string) =>
  `${origin.replace(/^http/, 'ws')}/api/notifications/connections`;

export const reconnectDelay = (attempt: number, random: () => number) =>
  Math.min(MAX_DELAY, BASE_DELAY * 2 ** attempt) * (0.5 + random() / 2);

export function parseNotificationMessage(data: unknown): Notification | null {
  if (typeof data !== 'string') return null;
  try {
    const message: unknown = JSON.parse(data);
    if (typeof message !== 'object' || message === null) return null;
    const { type, notification } = message as Record<string, unknown>;
    if (
      type !== NOTIFICATION_CREATED ||
      typeof notification !== 'object' ||
      notification === null
    ) {
      return null;
    }
    const { notificationSeq } = notification as Record<string, unknown>;
    return typeof notificationSeq === 'number' ? (notification as Notification) : null;
  } catch {
    return null;
  }
}

export function isConnectionReadyMessage(data: unknown) {
  if (typeof data !== 'string') return false;
  try {
    const message: unknown = JSON.parse(data);
    return (
      typeof message === 'object' &&
      message !== null &&
      (message as Record<string, unknown>).type === CONNECTION_READY
    );
  } catch {
    return false;
  }
}

export class NotificationChannel {
  private socket: WebSocket | null = null;
  private attempt = 0;
  private retryTimer: ReturnType<typeof setTimeout> | undefined;
  private stopped = false;
  private reconnecting = false;

  constructor(
    private readonly url: string,
    private readonly handlers: NotificationChannelHandlers,
    private readonly create: SocketFactory = (url) => new WebSocket(url),
    private readonly random: () => number = Math.random,
  ) {}

  open() {
    this.stopped = false;
    this.connect();
  }

  resume() {
    if (this.stopped || this.socket) return;
    clearTimeout(this.retryTimer);
    this.attempt = 0;
    this.connect();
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
      if (this.reconnecting) this.handlers.onReconnect();
      this.reconnecting = false;
      this.attempt = 0;
    });
    socket.addEventListener('message', (event: MessageEvent) => {
      if (isConnectionReadyMessage(event.data)) {
        this.handlers.onReady();
        return;
      }
      const notification = parseNotificationMessage(event.data);
      if (notification) this.handlers.onNotification(notification);
    });
    socket.addEventListener('close', (event: CloseEvent) => {
      if (this.socket !== socket) return;
      this.socket = null;
      if (this.stopped) return;
      this.reconnecting = true;
      if (event.code === POLICY_VIOLATION) return;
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
