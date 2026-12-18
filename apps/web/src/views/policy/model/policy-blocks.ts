import type { PolicyBlock, PolicyListItem } from './policy-document';

export const text = (...lines: string[]): PolicyBlock => ({ type: 'text', lines });

export const ol = (...items: PolicyListItem[]): PolicyBlock => ({
  type: 'list',
  ordered: true,
  items,
});

export const ul = (...items: PolicyListItem[]): PolicyBlock => ({
  type: 'list',
  ordered: false,
  items,
});

export const table = (head: string[], ...rows: string[][]): PolicyBlock => ({
  type: 'table',
  head,
  rows,
});
