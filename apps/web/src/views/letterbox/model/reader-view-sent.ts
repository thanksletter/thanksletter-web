import { type Letter, STATUS } from '@/entities/letter';

import type { ReaderView, ViewInput } from './reader-view';

export function sentView(letter: Letter, input: ViewInput): ReaderView {
  return {
    code: letter.code,
    person: letter.to,
    suffix: ' 님에게 보낸 편지',
    meta: `${letter.short ?? letter.date} 보냄`,
    menu: null,
    card: {
      date: letter.date,
      to: `${letter.to.name}에게`,
      body: letter.body,
      sign: `${letter.sign ?? letter.from.name ?? input.userName} 드림`,
      photos: letter.photos ?? [],
    },
    badge: STATUS[letter.status ?? 'unread'],
    alert: input.alert,
    note:
      letter.status === 'read'
        ? `${letter.readAt ? `${letter.readAt}에` : '오늘'} ${letter.to.name} 님이 읽었어요.`
        : `${letter.to.name} 님이 아직 편지를 열어 보지 않았어요.`,
    actions: [],
  };
}
