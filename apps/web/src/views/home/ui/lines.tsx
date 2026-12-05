import { Fragment } from 'react';

type LinesProps = {
  lines: string[];
};

export function Lines({ lines }: LinesProps) {
  return lines.map((line, index) => (
    <Fragment key={line}>
      {index > 0 && <br />}
      {line}
    </Fragment>
  ));
}
