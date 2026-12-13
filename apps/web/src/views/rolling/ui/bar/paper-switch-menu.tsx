import { paperList } from '../../model/paper-access';
import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { PaperSwitchItem } from './paper-switch-item';
import { SwitchCreateButton } from './switch-create-button';
import { SwitchSettingsButton } from './switch-settings-button';

export function PaperSwitchMenu() {
  const { ready, menus, state, navigation, createForm, settings } = useRollingContext();
  const { bindPaperMenu } = menus;
  const papers = ready && menus.paperMenu ? paperList(state.papers) : [];
  return (
    <div
      className={styles.paperSwitchMenu}
      role="menu"
      ref={bindPaperMenu}
      hidden={!menus.paperMenu}
    >
      <button
        className={styles.paperSwitchAll}
        type="button"
        role="menuitem"
        onClick={() => navigation.showHub('push')}
      >
        모든 롤링 페이퍼
      </button>
      <div className={styles.paperSwitchList}>
        {papers.map((paper) => (
          <PaperSwitchItem
            key={paper.key}
            name={paper.name}
            current={paper.key === state.owner}
            onPick={(current) => {
              menus.setPaperMenu(false);
              if (!current) navigation.loadPaper(paper.key, 'push');
            }}
          />
        ))}
      </div>
      <SwitchCreateButton onClick={createForm.open} />
      <SwitchSettingsButton hidden={!state.access.owner} onClick={settings.open} />
    </div>
  );
}
