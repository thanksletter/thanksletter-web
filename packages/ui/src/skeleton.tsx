import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import styles from './skeleton.module.scss';
import { ui } from './ui';

type SkeletonProps = {
  width?: number | string;
  height?: number | string;
  circle?: boolean;
  className?: string;
};

export function Skeleton({ width = '100%', height = 16, circle, className }: SkeletonProps) {
  return (
    <span
      className={cx(styles.skeleton, circle && styles.circle, className)}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

type SkeletonGroupProps = {
  label: string;
  children: ReactNode;
};

export function SkeletonGroup({ label, children }: SkeletonGroupProps) {
  return (
    <>
      <span role="status" className={ui.visuallyHidden}>
        {label}
      </span>
      {children}
    </>
  );
}
