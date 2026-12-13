export type Layer = 'direct' | 'body' | 'preview';

type LayerState = { write?: Layer } | null;

export const currentLayer = () => (history.state as LayerState)?.write;

export function pushLayer(name: Layer) {
  history.pushState({ ...(history.state as object), write: name }, '');
}

export function clearLayer() {
  history.replaceState({ ...(history.state as object), write: undefined }, '');
}

export function cameFromSite() {
  try {
    return document.referrer !== '' && new URL(document.referrer).origin === location.origin;
  } catch {
    return false;
  }
}
