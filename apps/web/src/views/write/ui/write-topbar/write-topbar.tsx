'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';
import { Topbar } from '@/widgets/app-shell';

import { useComposerContext } from '../../model/composer-context';
import styles from '../write-page.module.scss';

export function WriteTopbar() {
  const { step, goBack, flushSave, openPreview } = useComposerContext();

  return (
    <Topbar
      title=""
      onBack={goBack}
      action={
        <>
          <Link className={ui.appTopbarAction} href={routes.home} hidden onClick={flushSave}>
            나가기
          </Link>
          <button
            className={cx(ui.appTopbarAction, styles.composerPreviewOpen)}
            type="button"
            hidden={step !== 'body'}
            onClick={openPreview}
          >
            미리 보기
          </button>
        </>
      }
    />
  );
}
