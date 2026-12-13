import { classNames as cx } from '@thanksletter/utils';

import styles from '../about-page.module.scss';

type TocLinkProps = {
  target: string;
  label: string;
  sub?: boolean;
};

export function TocLink({ target, label, sub }: TocLinkProps) {
  return (
    <a
      className={cx(styles.aboutTocLink, sub && styles.aboutTocSublink)}
      href={`#${target}`}
      data-toc
    >
      {label}
    </a>
  );
}
