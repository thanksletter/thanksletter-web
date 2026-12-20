import { ChevronDownIcon } from '@thanksletter/ui';

import { MAX_FACES, type Presence } from '../../model/paper-presence';
import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { PresenceFace } from './presence-face';

type MembersButtonProps = { presence: Presence };

export function MembersButton({ presence }: MembersButtonProps) {
  const { menus } = useRollingContext();
  const { bindMembersButton } = menus;
  const faces = presence.members.filter((member) => member.viewing).slice(0, MAX_FACES);
  const rest = presence.viewing - faces.length;
  return (
    <button
      className={styles.paperMembers}
      type="button"
      aria-label={`멤버 ${presence.members.length}명, ${presence.viewing}명 보는 중`}
      aria-haspopup="menu"
      aria-expanded={menus.membersMenu}
      ref={bindMembersButton}
      onClick={() => menus.setMembersMenu(!menus.membersMenu)}
    >
      <span className={styles.paperMembersFaces}>
        {faces.map((member) => (
          <PresenceFace key={member.id} member={member} />
        ))}
      </span>
      {rest > 0 && <span>외 {rest}명</span>}
      <ChevronDownIcon className={styles.paperMembersChevron} />
    </button>
  );
}
