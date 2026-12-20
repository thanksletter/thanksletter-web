import { LockIcon, PersonAvatar, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import type { InviteModel } from '../../model/use-invite';
import { InviteAskActions } from './invite-ask-actions';
import { InviteDoneActions } from './invite-done-actions';
import { InviteFailedActions } from './invite-failed-actions';
import { InviteFriendActions } from './invite-friend-actions';
import { InviteInvalidActions } from './invite-invalid-actions';
import { InviteOwnActions } from './invite-own-actions';
import styles from './invite-page.module.scss';

type InviteCardProps = { invite: InviteModel; title: string; body: string };

export function InviteCard({ invite, title, body }: InviteCardProps) {
  return (
    <div className={styles.inviteCard}>
      <span className={cx(ui.stateMark, styles.inviteLock)} aria-hidden="true">
        <LockIcon />
      </span>
      {invite.inviter && (
        <PersonAvatar
          name={invite.inviter.name}
          tone={invite.inviter.tone}
          className={styles.inviteAvatar}
        />
      )}
      <h1 className={styles.inviteTitle}>{title}</h1>
      <p className={styles.inviteBody}>{body}</p>
      <InviteAskActions
        signedIn={invite.signedIn}
        pending={invite.pending}
        loginHref={invite.loginHref}
        onAccept={invite.accept}
        onLogin={invite.login}
      />
      <InviteDoneActions preview={invite.preview} />
      <InviteFriendActions onWrite={invite.write} />
      <InviteOwnActions copy={invite.copy} />
      <InviteInvalidActions />
      <InviteFailedActions onRetry={invite.retry} />
    </div>
  );
}
