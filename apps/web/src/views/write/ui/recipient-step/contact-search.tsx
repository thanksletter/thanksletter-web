import { SearchIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { RefObject } from 'react';

import styles from '../write-page.module.scss';

type ContactSearchProps = {
  inputRef: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (value: string) => void;
};

export function ContactSearch({ inputRef, value, onChange }: ContactSearchProps) {
  return (
    <label className={cx(ui.search, styles.search)}>
      <SearchIcon />
      <input
        ref={inputRef}
        className={ui.searchInput}
        type="search"
        placeholder="이름으로 찾기"
        aria-label="이름으로 찾기"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
