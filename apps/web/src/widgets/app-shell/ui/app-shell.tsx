import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { SiteHeader } from './site-header/site-header';

type AppShellProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> & {
  mainClassName?: string;
  mainProps?: Omit<ComponentPropsWithoutRef<'main'>, 'className' | 'id' | 'children'>;
  topbar?: ReactNode;
  hideLogin?: boolean;
  children: ReactNode;
};

export function AppShell({
  className,
  mainClassName,
  mainProps,
  topbar,
  hideLogin,
  children,
  ...props
}: AppShellProps) {
  return (
    <div {...props} className={cx(ui.app, className)}>
      <SiteHeader hideLogin={hideLogin} />
      {topbar}
      <main {...mainProps} id="main" className={cx(ui.appMain, mainClassName)}>
        {children}
      </main>
    </div>
  );
}
