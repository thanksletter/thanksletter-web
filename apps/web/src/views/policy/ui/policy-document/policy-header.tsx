import styles from '../policy-page.module.scss';

type PolicyHeaderProps = {
  title: string;
  effectiveDate: string;
  lead?: string;
};

export function PolicyHeader({ title, effectiveDate, lead }: PolicyHeaderProps) {
  return (
    <>
      <h1 className={styles.policyTitle}>{title}</h1>
      <p className={styles.policyMeta}>시행일 {effectiveDate}</p>
      {lead && <p className={styles.policyLead}>{lead}</p>}
    </>
  );
}
