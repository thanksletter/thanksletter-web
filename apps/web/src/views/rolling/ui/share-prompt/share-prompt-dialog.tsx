import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

import { useRollingContext } from '../../model/rolling-context';

const TEXT = {
  mine: {
    title: '내 롤링 페이퍼도 공유해 보세요',
    body: '링크를 받은 친구들이 내 롤링 페이퍼에도 마음을 남길 수 있어요.',
  },
  group: {
    title: '함께 쓸 사람을 더 초대해 보세요',
    body: '이 롤링 페이퍼 링크를 보내면 더 많은 사람이 함께 포스트잇을 붙일 수 있어요.',
  },
} as const;

export function SharePromptDialog() {
  const { state, sharePrompt, closeSharePrompt } = useRollingContext();
  const prompt = state.sharePrompt;
  const text = TEXT[prompt?.kind ?? 'mine'];
  return (
    <Layer open={prompt !== null} onClose={closeSharePrompt} aria-labelledby="share-prompt-title">
      <Sheet>
        <h2 className={ui.sheetTitle} id="share-prompt-title">
          {text.title}
        </h2>
        <p className={ui.sheetBody}>{text.body}</p>
        <ConfirmDock
          confirmLabel="링크 복사"
          cancelLabel="다음에"
          onCancel={closeSharePrompt}
          onConfirm={() => {
            sharePrompt.copy();
            closeSharePrompt();
          }}
        />
      </Sheet>
    </Layer>
  );
}
