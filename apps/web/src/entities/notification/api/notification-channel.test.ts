import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  NotificationChannel,
  notificationChannelUrl,
  parseNotificationMessage,
} from './notification-channel';

class FakeSocket extends EventTarget {
  closedWith: number | null = null;

  close(code: number) {
    this.closedWith = code;
  }

  open() {
    this.dispatchEvent(new Event('open'));
  }

  receive(data: unknown) {
    this.dispatchEvent(new MessageEvent('message', { data }));
  }

  drop(code: number) {
    this.dispatchEvent(new CloseEvent('close', { code }));
  }
}

const URL = 'wss://dev.thanksletter.com/api/notifications/connections';

const NOTIFICATION = {
  notificationSeq: 21,
  type: 'NOTE_RECEIVED',
  message: '지민 님이 쪽지를 보냈어요.',
  targetId: '15',
  read: false,
  createdAt: '2026-12-20T12:00:00Z',
};

function setup() {
  const sockets: FakeSocket[] = [];
  const onNotification = vi.fn();
  const onReconnect = vi.fn();
  const onConnectFailed = vi.fn();
  const channel = new NotificationChannel(
    URL,
    { onNotification, onReconnect, onConnectFailed },
    () => {
      const socket = new FakeSocket();
      sockets.push(socket);
      return socket as unknown as WebSocket;
    },
    () => 1,
  );
  channel.open();
  return { channel, sockets, onNotification, onReconnect, onConnectFailed };
}

describe('notificationChannelUrl', () => {
  it('https 주소는 wss 주소로 변경한다', () => {
    expect(notificationChannelUrl('https://dev.thanksletter.com')).toBe(URL);
  });
});

describe('parseNotificationMessage', () => {
  it('새 알림 메시지에서 알림을 꺼낸다', () => {
    const data = JSON.stringify({ type: 'NOTIFICATION_CREATED', notification: NOTIFICATION });

    expect(parseNotificationMessage(data)).toEqual(NOTIFICATION);
  });

  it('형식이 다른 메시지는 무시한다', () => {
    expect(parseNotificationMessage('not json')).toBeNull();
    expect(
      parseNotificationMessage(JSON.stringify({ type: 'OTHER', notification: NOTIFICATION })),
    ).toBeNull();
    expect(parseNotificationMessage(JSON.stringify({ type: 'NOTIFICATION_CREATED' }))).toBeNull();
  });
});

describe('NotificationChannel', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('새 알림을 받으면 알림을 전달한다', () => {
    const { sockets, onNotification } = setup();
    sockets[0].open();

    sockets[0].receive(
      JSON.stringify({ type: 'NOTIFICATION_CREATED', notification: NOTIFICATION }),
    );

    expect(onNotification).toHaveBeenCalledWith(NOTIFICATION);
  });

  it('연결이 끊기면 다시 연결하고 다시 연결되면 알린다', () => {
    const { sockets, onReconnect } = setup();
    sockets[0].open();

    sockets[0].drop(1006);
    vi.advanceTimersByTime(1_000);
    sockets[1].open();

    expect(sockets).toHaveLength(2);
    expect(onReconnect).toHaveBeenCalledTimes(1);
  });

  it('연결 실패가 계속되어도 최대 30초 간격으로 다시 연결한다', () => {
    const { sockets } = setup();

    for (let attempt = 0; attempt < 20; attempt += 1) {
      sockets[attempt].drop(1006);
      vi.advanceTimersByTime(30_000);
    }

    expect(sockets).toHaveLength(21);
  });

  it('첫 연결에 실패한 뒤 연결되어도 놓친 알림을 조회하도록 알린다', () => {
    const { sockets, onReconnect, onConnectFailed } = setup();

    sockets[0].drop(1006);
    vi.advanceTimersByTime(1_000);
    sockets[1].open();

    expect(onConnectFailed).toHaveBeenCalledOnce();
    expect(onReconnect).toHaveBeenCalledOnce();
  });

  it('연결된 뒤 끊긴 것은 연결 실패로 알리지 않는다', () => {
    const { sockets, onConnectFailed } = setup();
    sockets[0].open();

    sockets[0].drop(1006);

    expect(onConnectFailed).not.toHaveBeenCalled();
  });

  it('로그인이 끝나 서버가 연결을 닫으면 다시 연결하지 않는다', () => {
    const { sockets } = setup();
    sockets[0].open();

    sockets[0].drop(1008);
    vi.advanceTimersByTime(60_000);

    expect(sockets).toHaveLength(1);
  });

  it('닫으면 연결을 정상 종료하고 다시 연결하지 않는다', () => {
    const { channel, sockets } = setup();
    sockets[0].open();

    channel.close();
    sockets[0].drop(1000);
    vi.advanceTimersByTime(60_000);

    expect(sockets[0].closedWith).toBe(1000);
    expect(sockets).toHaveLength(1);
  });
});
