import { Button, Dock, DockRow, PersonAvatar, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { classNames as cx } from '@thanksletter/utils';

import { useSheetExpand } from '@/shared/lib/use-sheet-expand';

import { useRollingContext } from '../../model/rolling-context';
import styles from '../rolling.module.scss';

export function PaperInvitesDialog() {
  const { dialogs, invites, state } = useRollingContext();
  const { sheetRef, scrollRef } = useSheetExpand<HTMLElement, HTMLDivElement>();
  const empty = invites.rows.length === 0;
  const close = () => dialogs.closeDialog('invites');
  return (
    <Layer
      open={dialogs.dialog === 'invites'}
      onClose={close}
      data-name="invites"
      aria-labelledby="invites-title"
    >
      <Sheet
        ref={sheetRef}
        panel
        className={cx(styles.paperGroupSheet, styles.paperMembersSheet, styles.paperInvitesSheet)}
      >
        <h2 className={ui.sheetTitle} id="invites-title">
          참여 요청
        </h2>
        <p className={ui.sheetBody}>
          {empty
            ? '아직 받은 초대가 없어요. 먼저 친구들을 초대해 보는건 어떨까요?'
            : `친구들이 ${state.userName}님을 초대했어요. 함께 롤링 페이퍼를 작성해봐요.`}
        </p>
        <div className={styles.paperMembersScroll} ref={scrollRef}>
          <div className={styles.paperInviteList}>
            {invites.rows.map((row) => (
              <div className={styles.paperInvite} key={row.id}>
                <p className={styles.paperInviteTitle}>{row.title}</p>
                <div className={styles.paperInviteFrom}>
                  <PersonAvatar name={row.from.name} tone={row.from.tone} small />
                  <span className={styles.paperInviteName}>{row.from.name}</span>
                </div>
                <p className={styles.paperInviteMeta}>{row.meta}</p>
                <div className={styles.paperInviteActions}>
                  <Button
                    size="small"
                    aria-label={`${row.title} 참여 요청 승인`}
                    onClick={() => row.answer(true)}
                  >
                    승인
                  </Button>
                  <Button
                    size="small"
                    variant="ghost"
                    aria-label={`${row.title} 참여 요청 거절`}
                    onClick={() => row.answer(false)}
                  >
                    거절
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <Dock>
          <DockRow>
            {empty ? (
              <>
                <Button variant="ghost" onClick={close}>
                  닫기
                </Button>
                <Button onClick={invites.startCreate}>초대하기</Button>
              </>
            ) : (
              <Button onClick={close}>닫기</Button>
            )}
          </DockRow>
        </Dock>
      </Sheet>
    </Layer>
  );
}
