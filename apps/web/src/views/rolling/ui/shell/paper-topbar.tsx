import { BackIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';

export function PaperTopbar() {
  const { navigation, menus, state } = useRollingContext();
  const paperView = navigation.view === 'paper';
  return (
    <div className={cx(ui.appTopbar, styles.paperTopbar, paperView && styles.paperView)}>
      <button
        className={ui.appTopbarBack}
        type="button"
        aria-label="뒤로"
        onClick={navigation.goBack}
      >
        <BackIcon />
      </button>
      <button
        className={cx(ui.appTopbarTitle, styles.paperTopbarTitle)}
        type="button"
        aria-haspopup="menu"
        aria-expanded={menus.paperMenu}
        data-paper-toggle
        onClick={() => {
          if (paperView) menus.setPaperMenu(!menus.paperMenu);
        }}
      >
        {state.title ?? '롤링 페이퍼'}
      </button>
      <span className={ui.appTopbarAction} />
    </div>
  );
}
