'use client';

import { useQuery } from '@tanstack/react-query';
import { Button, Switch, ui } from '@thanksletter/ui';

import { shareLinkQuery } from '@/entities/rolling-paper';

import type { ShareLinkSettings } from '../model/use-share-link-settings';
import styles from './share-link-section.module.scss';

type ShareLinkSectionProps = {
  shareToken: string;
  link: ShareLinkSettings;
  labelClassName: string;
  onReissue: () => void;
};

function statusText(open: boolean | undefined, failed: boolean) {
  if (open === undefined) {
    return failed ? '링크 상태를 확인하지 못했어요.' : '링크 상태를 확인하고 있어요.';
  }
  return open
    ? '열려 있어요. 링크를 받은 사람이 들어올 수 있어요.'
    : '닫혀 있어요. 링크로 새로 들어올 수 없어요.';
}

export function ShareLinkSection({
  shareToken,
  link,
  labelClassName,
  onReissue,
}: ShareLinkSectionProps) {
  const { data: open, isError } = useQuery(shareLinkQuery(shareToken));
  const { text, failed } = link.message;
  return (
    <>
      <p className={labelClassName} id="share-link-label">
        공유 링크
      </p>
      <div className={styles.row}>
        <p className={styles.status} id="share-link-status">
          {statusText(open, isError)}
        </p>
        <Switch
          className={styles.switch}
          checked={open ?? false}
          disabled={open === undefined || link.pending}
          onCheckedChange={link.changeOpen}
          aria-labelledby="share-link-label"
          aria-describedby="share-link-status"
        />
      </div>
      <Button variant="ghost" size="small" disabled={link.pending} onClick={onReissue}>
        링크 재발급
      </Button>
      <p className={failed ? ui.fieldError : styles.message} role="status" hidden={text === ''}>
        {text}
      </p>
    </>
  );
}
