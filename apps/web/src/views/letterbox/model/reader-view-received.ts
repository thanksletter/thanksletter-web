import { type Letter, letterCardOf } from '@/entities/letter';

import type { ReaderView, ViewInput } from './reader-view';

export function receivedView(letter: Letter, input: ViewInput): ReaderView {
  return {
    code: letter.code,
    person: letter.from,
    suffix: ' 님이 보낸 편지',
    meta: `${letter.short ?? letter.date} 받음`,
    badge: null,
    menu: { report: !input.reported.includes(letter.code) },
    alert: input.alert,
    note: '',
    card: letterCardOf(letter),
    actions: ['reply'],
  };
}
