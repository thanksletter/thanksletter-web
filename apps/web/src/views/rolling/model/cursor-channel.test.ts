import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  CursorChannel,
  cursorChannelUrl,
  parseCursorMessage,
  reconnectDelay,
} from './cursor-channel';

class FakeSocket extends EventTarget {
  readyState: number = WebSocket.CONNECTING;
  sent: string[] = [];
  closedWith: number | null = null;

  send(data: string) {
    this.sent.push(data);
  }

  close(code: number) {
    this.closedWith = code;
  }

  open() {
    this.readyState = WebSocket.OPEN;
    this.dispatchEvent(new Event('open'));
  }

  receive(data: unknown) {
    this.dispatchEvent(new MessageEvent('message', { data }));
  }

  drop(code: number) {
    this.readyState = WebSocket.CLOSED;
    this.dispatchEvent(new CloseEvent('close', { code }));
  }
}

const URL = 'wss://dev.thanksletter.com/api/rolling-papers/rp1/cursors';

function setup() {
  const sockets: FakeSocket[] = [];
  const onMessage = vi.fn();
  const onOpen = vi.fn();
  const onConnectFailed = vi.fn();
  const channel = new CursorChannel(
    URL,
    { onMessage, onOpen, onConnectFailed },
    () => {
      const socket = new FakeSocket();
      sockets.push(socket);
      return socket as unknown as WebSocket;
    },
    () => 1,
  );
  channel.open();
  return { channel, sockets, onMessage, onOpen, onConnectFailed };
}

describe('cursorChannelUrl', () => {
  it('https 주소는 wss 주소로 변경한다', () => {
    expect(cursorChannelUrl('https://dev.thanksletter.com', 'rp1')).toBe(URL);
  });

  it('http 주소는 ws 주소로 변경하고 롤링 페이퍼 번호를 인코딩한다', () => {
    expect(cursorChannelUrl('http://localhost:3000', 'a b')).toBe(
      'ws://localhost:3000/api/rolling-papers/a%20b/cursors',
    );
  });
});

describe('reconnectDelay', () => {
  it('시도할수록 두 배로 늘리고 10초를 넘지 않는다', () => {
    expect(reconnectDelay(0, () => 1)).toBe(500);
    expect(reconnectDelay(2, () => 1)).toBe(2000);
    expect(reconnectDelay(10, () => 1)).toBe(10_000);
  });

  it('지연 시간의 절반부터 전체 사이로 흩뜨린다', () => {
    expect(reconnectDelay(0, () => 0)).toBe(250);
  });
});

describe('parseCursorMessage', () => {
  it('보낸 사람 번호와 내용을 읽는다', () => {
    expect(parseCursorMessage('{"userSeq":3,"payload":{"x":1}}')).toEqual({
      userSeq: 3,
      payload: { x: 1 },
    });
  });

  it('JSON이 아니거나 보낸 사람 번호가 없으면 무시한다', () => {
    expect(parseCursorMessage('cursor')).toBeNull();
    expect(parseCursorMessage('{"payload":{}}')).toBeNull();
    expect(parseCursorMessage('null')).toBeNull();
    expect(parseCursorMessage(new ArrayBuffer(1))).toBeNull();
  });
});

describe('CursorChannel', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('연결된 뒤에만 메시지를 JSON으로 보낸다', () => {
    const { channel, sockets } = setup();

    channel.send({ type: 'leave' });
    sockets[0].open();
    channel.send({ type: 'leave' });

    expect(sockets[0].sent).toEqual(['{"type":"leave"}']);
  });

  it('받은 메시지를 읽어 전달하고 읽을 수 없는 메시지는 무시한다', () => {
    const { sockets, onMessage } = setup();
    sockets[0].open();

    sockets[0].receive('{"userSeq":2,"payload":{}}');
    sockets[0].receive('broken');

    expect(onMessage).toHaveBeenCalledOnce();
    expect(onMessage).toHaveBeenCalledWith({ userSeq: 2, payload: {} });
  });

  it('연결이 끊기면 기다렸다가 다시 연결하고, 다시 연결되면 알린다', () => {
    const { sockets, onOpen } = setup();
    sockets[0].open();

    sockets[0].drop(1006);
    vi.advanceTimersByTime(500);
    sockets[1].open();

    expect(sockets).toHaveLength(2);
    expect(onOpen).toHaveBeenCalledTimes(2);
  });

  it('권한이 없어 종료되면 다시 연결하지 않는다', () => {
    const { sockets } = setup();
    sockets[0].open();

    sockets[0].drop(1008);
    vi.advanceTimersByTime(60_000);

    expect(sockets).toHaveLength(1);
  });

  it('연결 실패가 계속되어도 최대 10초 간격으로 다시 연결한다', () => {
    const { sockets } = setup();

    for (let attempt = 0; attempt < 20; attempt += 1) {
      sockets[attempt].drop(1006);
      vi.advanceTimersByTime(10_000);
    }

    expect(sockets).toHaveLength(21);
  });

  it('연결하지 못했을 때만 연결 실패를 알린다', () => {
    const { sockets, onConnectFailed } = setup();
    sockets[0].open();
    sockets[0].drop(1006);
    expect(onConnectFailed).not.toHaveBeenCalled();

    vi.advanceTimersByTime(500);
    sockets[1].drop(1006);

    expect(onConnectFailed).toHaveBeenCalledOnce();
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

describe('CursorChannel 권한 확인', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function setupRejected() {
    const sockets: FakeSocket[] = [];
    const onRejected = vi.fn();
    const handlers = {
      onMessage: vi.fn(),
      onOpen: vi.fn(),
      onReconnect: vi.fn(),
      onConnectFailed: vi.fn(),
      onRejected,
    };
    const channel = new CursorChannel(
      URL,
      handlers,
      () => {
        const socket = new FakeSocket();
        sockets.push(socket);
        return socket as unknown as WebSocket;
      },
      () => 1,
    );
    channel.open();
    sockets[0].open();
    return { channel, sockets, onRejected };
  }

  it('서버가 1008로 종료하면 알리고 요청을 받은 뒤에만 다시 연결한다', () => {
    const { channel, sockets, onRejected } = setupRejected();

    sockets[0].drop(1008);
    vi.advanceTimersByTime(60_000);
    expect(onRejected).toHaveBeenCalledOnce();
    expect(sockets).toHaveLength(1);

    channel.resume();
    vi.advanceTimersByTime(500);
    expect(sockets).toHaveLength(2);
  });

  it('닫은 뒤에는 종료를 알리거나 다시 연결하지 않는다', () => {
    const { channel, sockets, onRejected } = setupRejected();

    channel.close();
    sockets[0].drop(1008);
    channel.resume();
    vi.advanceTimersByTime(60_000);

    expect(onRejected).not.toHaveBeenCalled();
    expect(sockets).toHaveLength(1);
  });
});
