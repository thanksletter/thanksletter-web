import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode } from 'react';

type TopbarTitleProps = {
  className?: string;
  onClick?: () => void;
  expanded?: boolean;
  children: ReactNode;
};

export function TopbarTitle({ className, onClick, expanded, children }: TopbarTitleProps) {
  if (!onClick) return <p className={cx(ui.appTopbarTitle, className)}>{children}</p>;
  return (
    <button
      className={cx(ui.appTopbarTitle, className)}
      type="button"
      aria-haspopup="menu"
      aria-expanded={expanded}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
