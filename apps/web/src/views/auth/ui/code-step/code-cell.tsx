import { ui } from '@thanksletter/ui';

type CodeCellProps = { digit: string; focused: boolean };

export function CodeCell({ digit, focused }: CodeCellProps) {
  return (
    <span
      className={ui.codeCell}
      data-filled={digit === '' ? undefined : ''}
      data-state={focused ? 'focus' : undefined}
    >
      {digit}
    </span>
  );
}
