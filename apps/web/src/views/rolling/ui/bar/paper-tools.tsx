import { useSavePaperImage } from '@/features/save-paper-image';

import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { CursorPicker } from './cursor-picker';
import { SaveImageButton } from './save-image-button';
import { SettingsButton } from './settings-button';
import { ShareButton } from './share-button';
import { WideButton } from './wide-button';

export function PaperTools() {
  const { state, share, settings, wide, toggleWide } = useRollingContext();
  const shown = state.title !== null;
  const { access } = state;
  const image = useSavePaperImage();
  return (
    <div className={styles.paperTools}>
      <CursorPicker />
      <WideButton wide={wide} onClick={toggleWide} />
      <ShareButton
        hidden={shown && !access.mine && !access.group && !access.shareToken}
        label={shown && access.group ? '초대 링크' : '링크 복사'}
        onClick={share.copy}
      />
      <SaveImageButton
        hidden={!shown}
        disabled={image.saving}
        onClick={() =>
          void image.save({
            title: state.title ?? '',
            background: state.background,
            notes: state.notes,
          })
        }
      />
      <SettingsButton hidden={!shown || !access.owner} onClick={settings.open} />
    </div>
  );
}
