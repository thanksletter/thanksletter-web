import { classNames as cx } from '@thanksletter/utils';

import type { PaperBg } from '@/entities/rolling-paper';

import { PATTERN_OPTIONS } from '../../model/constants';
import styles from '../rolling.module.scss';
import { PatternOption } from './pattern-option';

type PatternPickerProps = {
  value: PaperBg;
  onPick: (background: PaperBg) => void;
  className?: string;
};

export function PatternPicker({ value, onPick, className }: PatternPickerProps) {
  return (
    <div className={cx(styles.paperPatternList, className)} role="radiogroup" aria-label="무늬">
      {PATTERN_OPTIONS.map((option) => (
        <PatternOption
          key={option.pattern}
          paint={value.paint}
          pattern={option.pattern}
          label={option.label}
          checked={value.pattern === option.pattern}
          onClick={() => onPick({ ...value, pattern: option.pattern })}
        />
      ))}
    </div>
  );
}
