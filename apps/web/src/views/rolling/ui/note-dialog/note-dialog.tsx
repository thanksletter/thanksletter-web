import { Button, Dock, DockRow } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

import { CURSOR_OFFSET } from '../../model/constants';
import { authorFriend } from '../../model/people';
import { useRollingContext } from '../../model/rolling-context';
import { NoteDetail } from './note-detail';
import { NoteDetailLinks } from './note-detail-links';

export function NoteDialog() {
  const { dialogs, actions, state, editor } = useRollingContext();
  const note = actions.detail;
  const own = Boolean(note?.mine);
  const friend = authorFriend(note, state.owner);
  const close = () => dialogs.closeDialog('note');
  return (
    <Layer open={dialogs.dialog === 'note'} onClose={close} aria-labelledby="note-title">
      <Sheet panel>
        <NoteDetail note={note} linked={Boolean(friend)} onAuthor={actions.openAuthorPaper} />
        <Dock>
          <DockRow>
            <Button
              variant="ghost"
              hidden={!(own || state.access.owner)}
              onClick={() => note && actions.remove(note)}
            >
              삭제
            </Button>
            <Button
              variant="ghost"
              hidden={!own}
              onClick={() => {
                if (!note) return;
                close();
                editor.open({ x: note.x + CURSOR_OFFSET, y: note.y + CURSOR_OFFSET }, note);
              }}
            >
              수정하기
            </Button>
            <Button onClick={close}>닫기</Button>
          </DockRow>
          <NoteDetailLinks
            hidden={own}
            canBlock={state.access.owner && typeof note?.authorUserSeq === 'number'}
            onReport={() => {
              close();
              actions.openReport();
            }}
            onBlock={() => {
              close();
              actions.openBlock();
            }}
          />
        </Dock>
      </Sheet>
    </Layer>
  );
}
