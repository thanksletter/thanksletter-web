import { type Letter, readAtOf, STATUS, statusOf } from '@/entities/letter';

import type { ReaderAction, ReaderAlert, ReaderView, ViewInput } from './reader-view';

function sentStatus(letter: Letter, alert: ReaderAlert | null) {
  const status = statusOf(letter);
  const name = letter.to.name;
  const readAt = readAtOf(letter);
  const notes: Record<typeof status, [string, string, ReaderAction[]]> = {
    unread: ['', `${name} 님이 아직 편지를 열어 보지 않았어요.`, ['copy', 'stop']],
    read: ['', `${readAt ? `${readAt}에` : '오늘'} ${name} 님이 읽었어요.`, ['copy', 'stop']],
    closed: [
      `링크 공개를 중지했어요. ${name} 님은 이 편지를 더 이상 확인할 수 없어요.`,
      '',
      ['reopen'],
    ],
  };
  const [text, note, actions] = notes[status];
  const nextAlert: ReaderAlert | null = text ? { text, kind: 'info' } : alert;
  return { badge: STATUS[status], alert: nextAlert, note, actions };
}

export function sentView(letter: Letter, input: ViewInput): ReaderView {
  return {
    code: letter.code,
    person: letter.to,
    suffix: ' 님에게 보낸 편지',
    meta: `${letter.short ?? letter.date} 보냄`,
    friend: null,
    menu: null,
    card: {
      date: letter.date,
      to: `${letter.to.name}에게`,
      body: letter.body,
      sign: `${letter.sign ?? letter.from.name ?? input.userName} 드림`,
      photos: letter.photos ?? [],
    },
    ...sentStatus(letter, input.alert),
  };
}
