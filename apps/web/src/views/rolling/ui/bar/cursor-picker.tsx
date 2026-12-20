import { useEffect, useRef, useState } from 'react';

import { CURSOR_SHAPES, CURSOR_TONES, SHAPE_NAMES, TONE_NAMES } from '../../model/cursor-style';
import { useRollingContext } from '../../model/rolling-context';
import { CursorShape } from '../canvas/cursor-shape';
import styles from '../rolling.module.scss';

export function CursorPicker() {
  const { paperCursors, state, ready } = useRollingContext();
  const { style, setStyle } = paperCursors;
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (document.querySelector('dialog[open]')) {
        setOpen(false);
        return;
      }
      event.stopPropagation();
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('click', onClick);
    window.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [open]);

  if (!ready || !paperCursors.live) return null;
  return (
    <div className={styles.cursorPickerWrap} ref={wrapRef}>
      <button
        ref={buttonRef}
        className={styles.cursorPickerBtn}
        type="button"
        aria-label="내 커서 모양과 색"
        title="내 커서"
        aria-haspopup="dialog"
        aria-expanded={open}
        data-tone={style.tone}
        onClick={() => setOpen(!open)}
      >
        <CursorShape shape={style.shape} tone={style.tone} variant="solid" />
      </button>
      <div className={styles.cursorPicker} role="dialog" aria-label="내 커서" hidden={!open}>
        <p className={styles.cursorPickerLabel}>모양</p>
        <div className={styles.cursorPickerShapes}>
          {CURSOR_SHAPES.map((shape) => (
            <button
              key={shape}
              className={styles.cursorPickerShape}
              type="button"
              aria-label={SHAPE_NAMES[shape]}
              title={SHAPE_NAMES[shape]}
              aria-pressed={style.shape === shape}
              data-tone={style.tone}
              onClick={() => setStyle({ ...style, shape })}
            >
              <CursorShape
                shape={shape}
                tone={style.tone}
                variant={style.shape === shape ? 'solid' : 'line'}
              />
            </button>
          ))}
        </div>
        <p className={styles.cursorPickerLabel}>색</p>
        <div className={styles.cursorPickerTones}>
          {CURSOR_TONES.map((tone) => (
            <button
              key={tone}
              className={styles.cursorPickerTone}
              type="button"
              aria-label={TONE_NAMES[tone]}
              title={TONE_NAMES[tone]}
              aria-pressed={style.tone === tone}
              data-tone={tone}
              onClick={() => setStyle({ ...style, tone })}
            />
          ))}
        </div>
        <div className={styles.cursorPickerPreview} aria-hidden="true">
          <span className={styles.remoteCursor} data-tone={style.tone}>
            <CursorShape shape={style.shape} tone={style.tone} variant="solid" />
            <span className={styles.remoteCursorName}>{state.userName}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
