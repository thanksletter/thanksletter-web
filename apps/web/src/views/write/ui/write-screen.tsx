'use client';

import type { Draft } from '@/entities/letter';
import { GuestChoiceDialog, GuestPasswordDialog, SendConfirmDialog } from '@/features/send-letter';
import { AppShell } from '@/widgets/app-shell';

import { ComposerContext } from '../model/composer-context';
import { useComposer } from '../model/use-composer';
import { ComposerForm } from './composer-form/composer-form';
import { ComposerLayout } from './composer-layout/composer-layout';
import { LeaveDialog } from './leave-dialog/leave-dialog';
import { LetterPreview } from './letter-preview/letter-preview';
import { SentScreen } from './sent-screen/sent-screen';
import { WriteTopbar } from './write-topbar/write-topbar';

type WriteScreenProps = { onRestart: () => void; serverDraft?: Draft | null };

export function WriteScreen({ onRestart, serverDraft }: WriteScreenProps) {
  const composer = useComposer(serverDraft);

  return (
    <ComposerContext value={composer}>
      <AppShell topbar={<WriteTopbar />}>
        <ComposerLayout step={composer.step} preview={composer.preview}>
          <LetterPreview />
          <ComposerForm />
          <SentScreen onRestart={onRestart} />
        </ComposerLayout>
        <SendConfirmDialog
          recipient={composer.chosen}
          sender={composer.sender}
          onSend={composer.sendLetter}
          onChangeRecipient={composer.changeRecipient}
        />
        <GuestChoiceDialog
          open={composer.guest.choiceOpen}
          onClose={composer.guest.closeChoice}
          onChooseFriend={composer.chooseFriendForNote}
          onChooseLink={composer.guest.openPassword}
        />
        <GuestPasswordDialog guest={composer.guest} onSend={composer.sendGuestNote} />
        <LeaveDialog />
      </AppShell>
    </ComposerContext>
  );
}
