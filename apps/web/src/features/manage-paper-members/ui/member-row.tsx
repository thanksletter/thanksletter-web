import { Badge, Button, PersonAvatar } from '@thanksletter/ui';

import { PersonText } from '@/shared/ui/person-text';

import type { MemberItem } from '../model/member-item';
import styles from './members-dialog.module.scss';

type MemberRowProps = { member: MemberItem; rowClassName: string; nameClassName: string };

export function MemberRow({ member, rowClassName, nameClassName }: MemberRowProps) {
  const { avatarName, name, tone, sub, maker, actionLabel, onAction, busy = false } = member;
  return (
    <div className={rowClassName}>
      <PersonAvatar name={avatarName} tone={tone} />
      <PersonText name={name} sub={sub} nameClassName={nameClassName} />
      <Badge hidden={!maker}>만든 사람</Badge>
      <Button
        className={styles.paperMemberAction}
        variant="ghost"
        size="small"
        hidden={!onAction}
        disabled={busy}
        onClick={() => onAction?.()}
      >
        {onAction ? actionLabel : ''}
      </Button>
    </div>
  );
}
