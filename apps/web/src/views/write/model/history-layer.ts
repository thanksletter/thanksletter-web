export type Layer = 'recipient' | 'preview';

type LayerState = { write?: Layer } | null;

export const currentLayer = () => (history.state as LayerState)?.write;

export function pushLayer(name: Layer) {
  history.pushState({ ...(history.state as object), write: name }, '');
}
