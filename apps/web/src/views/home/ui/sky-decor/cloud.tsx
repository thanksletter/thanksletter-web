import { classNames as cx } from '@thanksletter/utils';

import styles from '../home-page.module.scss';

export type CloudKind = 'a' | 'b' | 'c';

const kindClass: Record<CloudKind, string | undefined> = {
  a: styles.cloudA,
  b: styles.cloudB,
  c: styles.cloudC,
};

type CloudProps = {
  kind: CloudKind;
};

export function Cloud({ kind }: CloudProps) {
  return <span className={cx(styles.cloud, kindClass[kind])} aria-hidden="true" />;
}
