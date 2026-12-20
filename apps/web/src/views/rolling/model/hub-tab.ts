import type { HubTabKey } from './hub-cards';

type HubEntry = { hubTab?: unknown } | null;

export function readHubTab(): HubTabKey {
  return (history.state as HubEntry)?.hubTab === 'joined' ? 'joined' : 'made';
}

export function writeHubTab(hubTab: HubTabKey) {
  if (readHubTab() === hubTab) return;
  history.replaceState({ ...(history.state as object), hubTab }, '');
}
