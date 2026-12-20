import { useState } from 'react';

import { hubCards, type HubTabKey, hubTabs } from '../../model/hub-cards';
import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { HubCard } from './hub-card';

const EMPTY_TEXT: Record<HubTabKey, string> = {
  made: '내가 만든 롤링 페이퍼가 없어요.',
  joined: '참여한 롤링 페이퍼가 없어요.',
};

export function HubCardGrid() {
  const { ready, state, navigation, hub } = useRollingContext();
  const [selected, setSelected] = useState<HubTabKey>('made');
  const cards = ready && navigation.view === 'hub' ? hubCards(state.papers, state.userName) : [];
  const tabs = hubTabs(cards);
  const current = tabs.find((tab) => tab.key === selected) ?? tabs[0];
  return (
    <>
      <div className={styles.paperHubTabs} role="tablist" aria-label="롤링 페이퍼 구분">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={styles.paperHubTab}
            type="button"
            role="tab"
            id={`hub-tab-${tab.key}`}
            aria-selected={tab.key === current.key}
            aria-controls="hub-panel"
            onClick={() => setSelected(tab.key)}
          >
            {tab.title}
            <span className={styles.paperHubTabCount}>{tab.cards.length}</span>
            <span className={styles.paperHubTabFresh} hidden={tab.fresh === 0}>
              {tab.fresh}
            </span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id="hub-panel" aria-labelledby={`hub-tab-${current.key}`}>
        <p className={styles.paperHubEmpty} hidden={!ready || current.cards.length > 0}>
          {EMPTY_TEXT[current.key]}
        </p>
        <div className={styles.paperHubGrid}>
          {current.cards.map((card) => (
            <HubCard
              key={card.entry.key}
              card={card}
              onOpen={() => navigation.loadPaper(card.entry.key, 'push')}
              onRemove={() => hub.deletePaper(card.entry)}
            />
          ))}
        </div>
      </div>
    </>
  );
}
