import { SearchIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../write-page.module.scss';

type ContactSearchProps = {
  value: string;
  onChange: (value: string) => void;
};

export function ContactSearch({ value, onChange }: ContactSearchProps) {
  return (
    <label className={cx(ui.search, styles.search)}>
      <SearchIcon />
      <input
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
