import { Button, Dock, DockRow, PersonAvatar, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { classNames as cx } from '@thanksletter/utils';

import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';

export function ProfileDialog() {
  const { dialogs, actions } = useRollingContext();
  const { profile } = actions;
  const close = () => dialogs.closeDialog('profile');
  return (
    <Layer open={dialogs.dialog === 'profile'} onClose={close} aria-labelledby="profile-name">
      <Sheet className={styles.paperProfile}>
        <PersonAvatar
          name={profile?.name ?? '지'}
          tone={profile?.tone ?? 2}
          className={styles.paperProfileAvatar}
        />
        <h2 className={cx(ui.sheetTitle, styles.paperProfileName)} id="profile-name">
          {profile?.title}
        </h2>
        <p className={styles.paperProfileStatus}>{profile?.status}</p>
        <Dock className={styles.paperDock}>
          <DockRow>
            <Button variant="ghost" onClick={close}>
              닫기
            </Button>
            <Button
              hidden={!profile?.action}
              disabled={profile?.action?.disabled}
              onClick={actions.profileAction}
            >
              {profile?.action?.label}
            </Button>
          </DockRow>
        </Dock>
      </Sheet>
    </Layer>
  );
}
