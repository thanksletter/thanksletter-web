import { SearchIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../letterbox.module.scss';

type InboxSearchProps = {
  label: string;
  placeholder: string;
  value: string;
  hidden: boolean;
  onChange: (value: string) => void;
};

export function InboxSearch({ label, placeholder, value, hidden, onChange }: InboxSearchProps) {
  return (
    <label className={cx(ui.search, styles.inboxSearch)} hidden={hidden}>
      <SearchIcon />
      <input
        className={ui.searchInput}
        type="search"
        placeholder={placeholder}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
