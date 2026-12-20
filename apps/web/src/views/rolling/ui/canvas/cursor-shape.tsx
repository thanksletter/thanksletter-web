import type { CursorShape as Shape } from '../../model/cursor-style';
import styles from '../rolling.module.scss';

const PATHS: Record<Shape, string> = {
  arrow: 'M4 2.6c0-.9 1-1.3 1.7-.8l13.6 11.3c.7.6.3 1.7-.6 1.8l-5.9.5-3.4 5.3c-.5.8-1.7.5-1.8-.4z',
  hand: 'M9 11V4.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5c0 3.5-2.5 6.5-6 6.5h-1c-2 0-3.3-1-4.3-2.6L4.3 14a1.5 1.5 0 0 1 2.4-1.8L9 15',
  pen: 'M15.5 4.5l4 4L9 19H5v-4z',
  heart: 'M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z',
  star: 'M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z',
  sparkle: 'M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z',
  plane:
    'M3.5 11.2l16-7c.6-.3 1.2.3.9.9l-7 16c-.3.6-1.2.6-1.4-.1l-1.8-6.1-6.1-1.8c-.7-.2-.7-1.1-.1-1.4z',
  smile:
    'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM8.5 14c.9 1.3 2.1 2 3.5 2s2.6-.7 3.5-2M9 9.8v.4M15 9.8v.4',
};

const LINE_SHAPES = new Set<Shape>(['hand', 'pen', 'smile']);

type CursorShapeProps = { shape: Shape; tone?: number; variant: 'solid' | 'line' };

export function CursorShape({ shape, tone, variant }: CursorShapeProps) {
  return (
    <svg
      className={styles.cursorShape}
      viewBox="0 0 24 24"
      data-look={variant}
      data-line={LINE_SHAPES.has(shape) || undefined}
      data-tone={tone}
      aria-hidden="true"
    >
      <path d={PATHS[shape]} />
    </svg>
  );
}
