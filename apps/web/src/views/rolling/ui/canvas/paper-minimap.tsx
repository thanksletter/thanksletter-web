import { useCallback } from 'react';

import { useRollingContext } from '../../model/rolling-context';
import { useMinimap } from '../../model/use-minimap';
import { useToolbarClearance } from '../../model/use-toolbar-clearance';
import styles from '../rolling.module.scss';
import { MinimapNote } from './minimap-note';

export function PaperMinimap() {
  const { cameraApi, editor, state } = useRollingContext();
  const minimap = useMinimap(cameraApi.camera);
  const { bindMap, bindFrame } = minimap;
  const bindClearance = useToolbarClearance();
  const bindNode = useCallback(
    (node: HTMLDivElement | null) => {
      bindMap(node);
      bindClearance(node);
    },
    [bindMap, bindClearance],
  );
  return (
    <div
      className={styles.paperMap}
      ref={bindNode}
      data-editing={editor.session ? '' : undefined}
      aria-label="전체 지도. 누르면 그 위치로 이동해요."
      role="img"
      {...minimap.handlers}
    >
      <div className={styles.paperMapNotes}>
        {state.notes.map((note) => (
          <MinimapNote key={note.id} note={note} mine={note.author === state.userName} />
        ))}
      </div>
      <span className={styles.paperMapFrame} ref={bindFrame} />
    </div>
  );
}
