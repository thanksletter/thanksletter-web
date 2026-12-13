import type { NoteActions } from './use-note-actions';
import type { NoteEditor } from './use-note-editor';
import type { PaperCameraApi } from './use-paper-camera';
import type { PaperState } from './use-paper-state';
import { usePointerGestures } from './use-pointer-gestures';
import { useTapListeners } from './use-tap-listeners';
import { useWheelZoom } from './use-wheel-zoom';

type GestureDeps = {
  cameraApi: PaperCameraApi;
  state: PaperState;
  editor: NoteEditor;
  actions: NoteActions;
  notify: (text: string) => void;
};

export function useViewportGestures({ cameraApi, state, editor, actions, notify }: GestureDeps) {
  const { tappedNote, onPointerDown, onPointerMove, onPointerUp } = usePointerGestures({
    camera: cameraApi.camera,
    state,
    actions,
    notify,
  });
  useTapListeners({ cameraApi, state, editor, actions, tappedNote });
  useWheelZoom(cameraApi);

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel: onPointerUp,
  };
}

export type ViewportGestures = ReturnType<typeof useViewportGestures>;
