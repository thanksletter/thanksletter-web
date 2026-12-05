'use client';

import type { Letter } from '@/entities/letter';
import { BlockDialog } from '@/features/block-user';
import { ReportDialog } from '@/features/report';

import { useLetterActions } from '../../model/use-letter-actions';
import { MismatchAlert } from '../gift-alerts/mismatch-alert';
import { NoticeAlert } from '../gift-alerts/notice-alert';
import { GiftBar } from '../gift-bar/gift-bar';
import { GiftMenu } from '../gift-bar/gift-menu';
import { GiftCard } from '../gift-card/gift-card';
import { GiftHead } from '../gift-head/gift-head';
import styles from '../letter-page.module.scss';
import { ReplyAction } from '../reply-action/reply-action';

type LetterReaderProps = { letter: Letter; action: string | null };

export function LetterReader({ letter, action }: LetterReaderProps) {
  const actions = useLetterActions(letter, action);
  return (
    <div className={styles.gift}>
      <GiftBar
        menu={
          <GiftMenu
            kept={actions.kept}
            blocked={actions.blocked}
            reported={actions.reported}
            onKeep={actions.keep}
            onBlock={() => actions.openDialog('block')}
            onReport={() => actions.openDialog('report')}
          />
        }
      />
      <GiftHead
        fromName={letter.from.name}
        toName={letter.to.name}
        friend={actions.friend}
        onRequestFriend={actions.addFriend}
      />
      <MismatchAlert visible={actions.mismatch} />
      <NoticeAlert message={actions.notice} />
      <GiftCard letter={letter} />
      <ReplyAction name={letter.from.name} onReply={actions.reply} />
      <BlockDialog
        name={letter.from.name}
        open={actions.dialog === 'block'}
        onClose={actions.closeDialog}
        onConfirm={actions.confirmBlock}
        dataName="block"
      />
      <ReportDialog
        open={actions.dialog === 'report'}
        reason={actions.reason}
        onReason={actions.setReason}
        onClose={actions.closeDialog}
        onConfirm={actions.confirmReport}
        dataName="report"
      />
    </div>
  );
}
