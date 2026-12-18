import styles from '../policy-page.module.scss';

type PolicyTableProps = {
  head: string[];
  rows: string[][];
};

export function PolicyTable({ head, rows }: PolicyTableProps) {
  return (
    <div className={styles.policyTableWrap}>
      <table className={styles.policyTable}>
        <thead>
          <tr>
            {head.map((cell) => (
              <th key={cell} className={styles.policyHeadCell} scope="col">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join('|')}>
              {row.map((cell, index) => (
                <td key={`${head[index]}-${cell}`} className={styles.policyCell}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
