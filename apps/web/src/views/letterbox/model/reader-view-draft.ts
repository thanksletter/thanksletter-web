import type { DraftItem } from './letterbox';
import type { ReaderView, ViewInput } from './reader-view';

export function draftView(draft: DraftItem, input: ViewInput): ReaderView {
  return {
    code: draft.code,
    person: draft.recipient,
    suffix: ' 님에게 쓰는 편지',
    meta: '',
    badge: null,
    friend: null,
    menu: null,
    alert: input.alert,
    note: `보내지 않으면 ${draft.removeOn}에 자동으로 삭제돼요.`,
    card: {
      date: '작성 중',
      to: `${draft.recipient.name}에게`,
      body: draft.body || '아직 내용을 쓰지 않았어요.',
      sign: `${draft.sign || input.userName} 드림`,
      photos: draft.photos ?? [],
    },
    actions: ['continue'],
  };
}
