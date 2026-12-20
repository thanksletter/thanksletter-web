'use client';

import type { NoteDraft } from '@/entities/letter';
import { GuestPasswordDialog, SendConfirmDialog } from '@/features/send-letter';
import { AppShell } from '@/widgets/app-shell';

import { ComposerContext } from '../model/composer-context';
import { useComposer } from '../model/use-composer';
import { ComposerForm } from './composer-form/composer-form';
import { ComposerLayout } from './composer-layout/composer-layout';
import { LeaveDialog } from './leave-dialog/leave-dialog';
import { LetterPreview } from './letter-preview/letter-preview';
import { SentScreen } from './sent-screen/sent-screen';
import { WriteTopbar } from './write-topbar/write-topbar';

type WriteScreenProps = { onRestart: () => void; serverDraft?: NoteDraft | null };

export function WriteScreen({ onRestart, serverDraft }: WriteScreenProps) {
  const composer = useComposer(serverDraft);

  return (
    <ComposerContext value={composer}>
      <AppShell topbar={<WriteTopbar />}>
        <ComposerLayout>
          {composer.step === 'sent' ? <SentScreen onRestart={onRestart} /> : <ComposerForm />}
          {composer.preview && <LetterPreview />}
        </ComposerLayout>
        <SendConfirmDialog
          recipient={composer.chosen}
          sender={composer.sender}
          onSend={composer.sendLetter}
          onChangeRecipient={composer.changeRecipient}
        />
        <GuestPasswordDialog guest={composer.guest} onSend={composer.sendGuestNote} />
        <LeaveDialog />
      </AppShell>
    </ComposerContext>
  );
}
