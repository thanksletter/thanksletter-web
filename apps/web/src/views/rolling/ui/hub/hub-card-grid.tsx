import { useEffect, useState } from 'react';

import { hubCards, type HubTabKey, hubTabs } from '../../model/hub-cards';
import { readHubTab, writeHubTab } from '../../model/hub-tab';
import { useRollingContext } from '../../model/rolling-context';
import { useHubDrag } from '../../model/use-hub-drag';
import styles from '../rolling.module.scss';
import { HubCard } from './hub-card';
import { HubSkeleton } from './hub-skeleton';

const EMPTY_TEXT: Record<HubTabKey, string> = {
  made: '내가 만든 롤링 페이퍼가 없어요.',
  joined: '참여한 롤링 페이퍼가 없어요.',
};

const FAILED_TEXT = '롤링 페이퍼를 불러오지 못했어요.';

export function HubCardGrid() {
  const { ready, state, navigation, hub } = useRollingContext();
  const [picked, setPicked] = useState<HubTabKey | null>(null);
  const hubOpen = ready && navigation.view === 'hub';
  const selected = picked ?? (hubOpen ? readHubTab() : 'made');
  const cards = hubOpen ? hubCards(state.papers, state.userName) : [];
  const tabs = hubTabs(cards);
  const current = tabs.find((tab) => tab.key === selected) ?? tabs[0];
  const keys = current.cards.map((card) => card.entry.key);
  const { order, dragging, gridRef, handlers } = useHubDrag(keys, state.reorderPapers);
  const byKey = new Map(current.cards.map((card) => [card.entry.key, card]));
  const loading = hubOpen && !state.papersReady && !state.papersFailed;

  useEffect(() => {
    if (hubOpen && picked) writeHubTab(picked);
  }, [hubOpen, picked]);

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
            onClick={() => setPicked(tab.key)}
          >
            {tab.title}
            <span className={styles.paperHubTabCount} hidden={!state.papersReady}>
              {tab.cards.length}
            </span>
            <span className={styles.paperHubTabFresh} hidden={tab.fresh === 0}>
              {tab.fresh}
            </span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id="hub-panel" aria-labelledby={`hub-tab-${current.key}`}>
        <p className={styles.paperHubEmpty} hidden={!ready || loading || current.cards.length > 0}>
          {state.papersReady ? EMPTY_TEXT[current.key] : FAILED_TEXT}
        </p>
        {loading && <HubSkeleton />}
        <div
          className={styles.paperHubGrid}
          ref={gridRef}
          data-sorting={dragging ? '' : undefined}
          {...handlers}
        >
          {order.flatMap((key) => {
            const card = byKey.get(key);
            if (!card) return [];
            return (
              <HubCard
                key={key}
                card={card}
                dragging={dragging === key}
                onPrepare={() => navigation.prepare(key)}
                onOpen={() => navigation.loadPaper(key, 'push')}
                onRemove={() => hub.deletePaper(card.entry)}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}
