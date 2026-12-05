import { MinusIcon, PlusIcon } from '@thanksletter/ui';

import { ZOOM_STEP } from '../../model/constants';
import { useRollingContext } from '../../model/rolling-context';
import { useZoomLabel } from '../../model/use-zoom-label';
import styles from '../rolling.module.scss';
import { ZoomButton } from './zoom-button';

export function ZoomControls() {
  const { cameraApi, state, editor } = useRollingContext();
  const { camera, fit } = cameraApi;
  const label = useZoomLabel(camera);
  return (
    <div
      className={styles.paperZoom}
      aria-label="확대와 축소"
      data-ref="zoom"
      hidden={Boolean(editor.session) || state.selectBar}
    >
      <ZoomButton label="축소" onClick={() => camera.zoomCenter(1 / ZOOM_STEP)}>
        <MinusIcon />
      </ZoomButton>
      <button
        className={styles.paperZoomValue}
        type="button"
        aria-label="화면에 맞추기"
        onClick={() => fit(state.notes)}
      >
        {label}
      </button>
      <ZoomButton label="확대" onClick={() => camera.zoomCenter(ZOOM_STEP)}>
        <PlusIcon />
      </ZoomButton>
    </div>
  );
}
