import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import type { ReactNode } from 'react';

import { TopbarBackButton } from './topbar-back-button';
import { TopbarSpacer } from './topbar-spacer';
import { TopbarTitle } from './topbar-title';

type TopbarProps = {
  title: ReactNode;
  action?: ReactNode;
  onBack?: () => void;
  back?: string;
  hideBack?: boolean;
  className?: string;
  titleClassName?: string;
  onTitleClick?: () => void;
  titleExpanded?: boolean;
};

export function Topbar({
  title,
  action,
  onBack,
  back = '/',
  hideBack,
  className,
  titleClassName,
  onTitleClick,
  titleExpanded,
}: TopbarProps) {
  return (
    <div className={cx(ui.appTopbar, className)}>
      {hideBack ? <TopbarSpacer /> : <TopbarBackButton fallback={back} onBack={onBack} />}
      <TopbarTitle className={titleClassName} onClick={onTitleClick} expanded={titleExpanded}>
        {title}
      </TopbarTitle>
      {action ?? <TopbarSpacer />}
    </div>
  );
}
