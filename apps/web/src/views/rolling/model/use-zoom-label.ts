import { useEffect, useState } from 'react';

import type { PaperCamera } from './paper-camera';

export function useZoomLabel(camera: PaperCamera) {
  const [label, setLabel] = useState('100%');
  useEffect(
    () => camera.subscribe((view) => setLabel(`${Math.round(view.scale * 100)}%`)),
    [camera],
  );
  return label;
}
