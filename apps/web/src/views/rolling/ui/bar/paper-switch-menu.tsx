import { useQuery } from '@tanstack/react-query';

import { paperListQuery, readPaperOrder } from '@/entities/rolling-paper';

import { paperList } from '../../model/paper-access';
import { sortPapers } from '../../model/paper-order';
import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { PaperSwitchItem } from './paper-switch-item';
import { SwitchCreateButton } from './switch-create-button';
import { SwitchSettingsButton } from './switch-settings-button';

export function PaperSwitchMenu() {
  const { ready, menus, state, navigation, createForm, settings } = useRollingContext();
  const { bindPaperMenu } = menus;
  const opened = ready && menus.paperMenu;
  const { data, isError } = useQuery({ ...paperListQuery(), enabled: opened });
  const papers = opened && data ? paperList(sortPapers(data, readPaperOrder())) : [];
  const status = isError ? '목록을 불러오지 못했어요' : '목록을 불러오는 중이에요';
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
      <div className={styles.paperSwitchList} hidden={data?.length === 0}>
        {!data && (
          <p className={styles.paperSwitchStatus} role="status">
            {status}
          </p>
        )}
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
