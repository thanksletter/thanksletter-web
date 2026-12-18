import { classNames as cx } from '@thanksletter/utils';

import type { PolicyListItem } from '../../model/policy-document';
import styles from '../policy-page.module.scss';

type PolicyListProps = {
  ordered: boolean;
  items: PolicyListItem[];
};

export function PolicyList({ ordered, items }: PolicyListProps) {
  const List = ordered ? 'ol' : 'ul';

  return (
    <List className={cx(styles.policyList, ordered ? styles.policyNumbered : styles.policyBullet)}>
      {items.map((item) =>
        typeof item === 'string' ? (
          <li key={item}>{item}</li>
        ) : (
          <li key={item.text}>
            {item.text}
            <ul className={styles.policySubList}>
              {item.items.map((subItem) => (
                <li key={subItem}>{subItem}</li>
              ))}
            </ul>
          </li>
        ),
      )}
    </List>
  );
}
