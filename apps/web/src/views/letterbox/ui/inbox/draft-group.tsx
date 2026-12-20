import { preview } from '@/entities/letter';

import { type DraftItem, itemKey } from '../../model/letterbox';
import styles from '../letterbox.module.scss';
import { DraftItemMenu } from './draft-item-menu';
import { type ItemMenuAnchor, SentItem } from './sent-item';

type DraftGroupProps = {
  drafts: DraftItem[];
  currentCode?: string;
  anchor?: ItemMenuAnchor;
  onOpen: (code: string) => void;
};

export function DraftGroup({ drafts, currentCode, anchor, onOpen }: DraftGroupProps) {
  return (
    <div className={styles.inboxGroup}>
      {drafts.map((draft) => (
        <SentItem
          key={draft.code}
          code={draft.code}
          person={draft.recipient}
          date={`${draft.removeOn} 삭제`}
          sub={preview(draft.body ?? '') || '아직 쓴 내용이 없어요'}
          label={draft.done ? '작성 완료' : '작성 중'}
          tone={draft.done ? 'blue' : ''}
          current={draft.code === currentCode}
          onOpen={() => onOpen(draft.code)}
          menuKey={itemKey('draft', draft.code)}
          anchor={anchor}
          menu={<DraftItemMenu draft={draft} />}
        />
      ))}
    </div>
  );
}
