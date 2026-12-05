import { Fragment } from 'react';

import styles from '../policy-page.module.scss';

type PolicyTextProps = {
  lines: string[];
};

export function PolicyText({ lines }: PolicyTextProps) {
  return (
    <p className={styles.policyText}>
      {lines.map((line, index) => (
        <Fragment key={line}>
          {index > 0 && <br />}
          {line}
        </Fragment>
      ))}
    </p>
  );
}
