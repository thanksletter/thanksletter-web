import { classNames as cx } from '@thanksletter/utils';

import styles from '../auth.module.scss';

type SparkProps = { variant: 'sparkA' | 'sparkB' | 'sparkC' | 'sparkD' | 'sparkE' };

export function Spark({ variant }: SparkProps) {
  return <span className={cx(styles.spark, styles[variant])} />;
}
