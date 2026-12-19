export const MIN_SCALE = 0.04;
export const MAX_SCALE = 2.5;
const GLIDE_MS = 280;

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export type CameraView = { x: number; y: number; scale: number };

type Listener = (view: CameraView) => void;

export class PaperCamera {
  private current: CameraView = { x: 0, y: 0, scale: 1 };
  private viewport: HTMLElement | null = null;
  private sheet: HTMLElement | null = null;
  private listeners = new Set<Listener>();
  private glideTimer: ReturnType<typeof setTimeout> | undefined;

  get view(): CameraView {
    return { ...this.current };
  }

  attach(viewport: HTMLElement, sheet: HTMLElement) {
    this.viewport = viewport;
    this.sheet = sheet;
    this.apply();
    return () => {
      clearTimeout(this.glideTimer);
      this.viewport = null;
      this.sheet = null;
    };
  }

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  rect() {
    return this.viewport?.getBoundingClientRect() ?? new DOMRect();
  }

  apply() {
    const { x, y, scale } = this.current;
    if (this.sheet) {
      this.sheet.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      this.sheet.style.setProperty('--paper-scale', String(scale));
    }
    this.listeners.forEach((listener) => listener(this.view));
  }

  set(next: Partial<CameraView>) {
    Object.assign(this.current, next);
    this.apply();
  }

  shift(deltaX: number, deltaY: number) {
    this.current.x += deltaX;
    this.current.y += deltaY;
  }

  zoomAt(scale: number, clientX: number, clientY: number) {
    const rect = this.rect();
    const view = this.current;
    const next = clamp(scale, MIN_SCALE, MAX_SCALE);
    const pointX = clientX - rect.left;
    const pointY = clientY - rect.top;
    view.x = pointX - ((pointX - view.x) / view.scale) * next;
    view.y = pointY - ((pointY - view.y) / view.scale) * next;
    view.scale = next;
    this.apply();
  }

  zoomCenter(factor: number) {
    const rect = this.rect();
    this.zoomAt(
      this.current.scale * factor,
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    );
  }

  centerOn(x: number, y: number, scale = this.current.scale) {
    const rect = this.rect();
    const next = clamp(scale, MIN_SCALE, MAX_SCALE);
    this.set({ scale: next, x: rect.width / 2 - x * next, y: rect.height / 2 - y * next });
  }

  toPaper(clientX: number, clientY: number) {
    const rect = this.rect();
    const view = this.current;
    return {
      x: (clientX - rect.left - view.x) / view.scale,
      y: (clientY - rect.top - view.y) / view.scale,
    };
  }

  glide() {
    const sheet = this.sheet;
    if (!sheet) return;
    clearTimeout(this.glideTimer);
    sheet.toggleAttribute('data-gliding', true);
    this.glideTimer = setTimeout(() => sheet.toggleAttribute('data-gliding', false), GLIDE_MS);
  }
}
