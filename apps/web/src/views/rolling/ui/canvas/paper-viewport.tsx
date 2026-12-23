import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';
import { PaperCoach } from './paper-coach';
import { PaperHint } from './paper-hint';
import { PaperMinimap } from './paper-minimap';
import { PaperNotice } from './paper-notice';
import { PaperSheet } from './paper-sheet';
import { PaperWelcome } from './paper-welcome';
import { ShareFallback, SharePromptFallback } from './share-fallback';
import { ZoomControls } from './zoom-controls';

const FOCUSABLE = 0;

export function PaperViewport() {
  const { cameraApi, gestures, state } = useRollingContext();
  const { bindViewport } = cameraApi;
  return (
    <div
      className={styles.paperViewport}
      ref={bindViewport}
      tabIndex={FOCUSABLE}
      aria-label="롤링 페이퍼 도화지. Enter 키로 포스트잇을 작성하고, 드래그해서 움직이고, 확대 버튼이나 두 손가락으로 크기를 조절할 수 있어요."
      data-background={state.background.paint}
      data-pattern={state.background.pattern}
      onPointerDown={gestures.onPointerDown}
      onPointerMove={gestures.onPointerMove}
      onPointerUp={gestures.onPointerUp}
      onPointerCancel={gestures.onPointerCancel}
    >
      <PaperSheet />
      <PaperHint />
      <PaperWelcome />
      <PaperCoach />
      <PaperNotice />
      <ShareFallback />
      <SharePromptFallback />
      <PaperMinimap />
      <ZoomControls />
    </div>
  );
}
