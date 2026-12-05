import styles from '../rolling.module.scss';

type GateTitleProps = { lead: string; tail: string | null };

export function GateTitle({ lead, tail }: GateTitleProps) {
  return (
    <h1 className={styles.paperGateTitle}>
      {lead}
      {tail !== null && (
        <>
          <br />
          {tail}
        </>
      )}
    </h1>
  );
}
