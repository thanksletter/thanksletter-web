import { SearchIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../letterbox.module.scss';

type InboxSearchProps = {
  label: string;
  value: string;
  hidden: boolean;
  onChange: (value: string) => void;
};

export function InboxSearch({ label, value, hidden, onChange }: InboxSearchProps) {
  return (
    <label className={cx(ui.search, styles.inboxSearch)} hidden={hidden}>
      <SearchIcon />
      <input
        className={ui.searchInput}
        type="search"
        placeholder="이름이나 편지 앞부분으로 찾기"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
