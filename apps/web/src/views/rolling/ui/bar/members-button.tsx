import { ChevronDownIcon } from '@thanksletter/ui';

import { MAX_FACES, type Presence } from '../../model/paper-presence';
import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { PresenceFace } from './presence-face';

type MembersButtonProps = { presence: Presence };

export function MembersButton({ presence }: MembersButtonProps) {
  const { menus, paperCursors } = useRollingContext();
  const { bindMembersButton } = menus;
  const faces = presence.members.slice(0, MAX_FACES);
  const rest = presence.members.length - faces.length;
  return (
    <button
      className={styles.paperMembers}
      type="button"
      aria-haspopup="menu"
      aria-expanded={menus.membersMenu}
      ref={bindMembersButton}
      onClick={() => menus.setMembersMenu(!menus.membersMenu)}
    >
      <span className={styles.paperMembersFaces}>
        {faces.map((member) => (
          <PresenceFace key={member.id} member={member} />
        ))}
        <span className={styles.paperMembersMore} hidden={rest <= 0}>
          +{rest}
        </span>
      </span>
      {paperCursors.live ? (
        <span className={styles.paperMembersLive}>{presence.viewing}명 보는 중</span>
      ) : (
        <span>{presence.members.length}명</span>
      )}
      <ChevronDownIcon className={styles.paperMembersChevron} />
    </button>
  );
}
