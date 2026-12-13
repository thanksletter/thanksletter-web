import { preview } from '@/entities/letter';

import { type DraftItem } from '../../model/letterbox';
import styles from '../letterbox.module.scss';
import { SentItem } from './sent-item';

type DraftGroupProps = {
  drafts: DraftItem[];
  currentCode?: string;
  onOpen: (code: string) => void;
};

export function DraftGroup({ drafts, currentCode, onOpen }: DraftGroupProps) {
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
        />
      ))}
    </div>
  );
}
