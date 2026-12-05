const MINE_HIDDEN_KEY = 'thanksletter.demo.mine-hidden';

export function isMineHidden() {
  try {
    return localStorage.getItem(MINE_HIDDEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function setMineHidden(hidden: boolean) {
  try {
    if (hidden) localStorage.setItem(MINE_HIDDEN_KEY, '1');
    else localStorage.removeItem(MINE_HIDDEN_KEY);
  } catch {
    return;
  }
}
