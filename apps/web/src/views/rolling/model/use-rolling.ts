import { useEffectEvent, useLayoutEffect, useState } from 'react';

import { useShareLinkSettings } from '@/features/manage-share-link';

import { closeWelcomeGuide, markGuideSeen } from './paper-guide';
import { useCreateForm } from './use-create-form';
import { useDialogs } from './use-dialogs';
import { useHubActions } from './use-hub-actions';
import { useMemberFriends } from './use-member-friends';
import { useMembers } from './use-members';
import { useMounted } from './use-mounted';
import { useNoteActions } from './use-note-actions';
import { useNoteEditor } from './use-note-editor';
import { useNotice } from './use-notice';
import { usePaperCamera } from './use-paper-camera';
import { usePaperCursors } from './use-paper-cursors';
import { usePaperInvites } from './use-paper-invites';
import { usePaperKeys } from './use-paper-keys';
import { usePaperMenus } from './use-paper-menus';
import { usePaperNavigation } from './use-paper-navigation';
import { usePaperPresence } from './use-paper-presence';
import { usePaperShare } from './use-paper-share';
import { usePaperState } from './use-paper-state';
import { useSettingsForm } from './use-settings-form';
import { useSharePrompt } from './use-share-prompt';
import { useViewportGestures } from './use-viewport-gestures';

export function useRolling() {
  const ready = useMounted();
  const { notice, showNotice: notify } = useNotice();
  const dialogs = useDialogs();
  const menus = usePaperMenus();
  const cameraApi = usePaperCamera();
  const state = usePaperState(ready);
  const editor = useNoteEditor(cameraApi.camera, state, notify);
  const navigation = usePaperNavigation({ state, editor, menus, dialogs, notify });
  const actions = useNoteActions({ state, dialogs, navigation, notify });
  const gestures = useViewportGestures({ cameraApi, state, editor, actions, notify });
  const createForm = useCreateForm({ dialogs, menus, navigation, notify });
  const shareLink = useShareLinkSettings(ready ? state.stored : null);
  const settings = useSettingsForm({ state, dialogs, menus, shareLink, notify });
  const members = useMembers({ state, dialogs, menus, navigation, notify });
  const memberFriends = useMemberFriends(notify);
  const invites = usePaperInvites({ ready, state, dialogs, notify, onCreate: createForm.open });
  const share = usePaperShare({ access: state.access, pending: shareLink.pending, notify });
  const hub = useHubActions(navigation);
  const sharePrompt = useSharePrompt({ prompt: state.sharePrompt, access: state.access, notify });
  const [wide, setWide] = useState(false);
  usePaperKeys({ cameraApi, state, editor, menus, actions, locked: navigation.gate !== null });
  const paperCursors = usePaperCursors({
    cameraApi,
    state,
    active: navigation.view === 'paper' && navigation.gate === null,
    onAccessLost: (paperKeys) => {
      dialogs.closeDialog();
      navigation.closePaper(paperKeys);
    },
  });
  const presence = usePaperPresence({ state, paperCursors });

  const fitNow = useEffectEvent(() => {
    cameraApi.fit(state.notes);
    if (navigation.gate === null) editor.restore();
  });
  useLayoutEffect(() => {
    if (state.fitToken) fitNow();
  }, [state.fitToken]);

  const refitNow = useEffectEvent(() => cameraApi.refit(state.notes));
  useLayoutEffect(() => {
    if (state.refitToken) refitNow();
  }, [state.refitToken]);

  return {
    ready,
    notice,
    dialogs,
    menus,
    cameraApi,
    state,
    editor,
    navigation,
    actions,
    gestures,
    createForm,
    settings,
    shareLink,
    members,
    memberFriends,
    invites,
    share,
    sharePrompt,
    hub,
    paperCursors,
    presence,
    wide,
    toggleWide: () => {
      setWide((current) => !current);
      state.requestFit();
    },
    closeWelcome: () => closeWelcomeGuide(state),
    closeSharePrompt: () => {
      markGuideSeen('SHARE', state.profile);
      state.setSharePrompt(null);
    },
    closeCoach: () => {
      markGuideSeen('COACH', state.profile);
      state.setCoach(false);
    },
  };
}

export type Rolling = ReturnType<typeof useRolling>;
