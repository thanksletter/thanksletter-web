import styles from '../policy-page.module.scss';

type PolicyHeaderProps = {
  title: string;
  lead: string;
};

export function PolicyHeader({ title, lead }: PolicyHeaderProps) {
  return (
    <>
      <h1 className={styles.policyTitle}>{title}</h1>
      <p className={styles.policyMeta}>시행일 [시행일]</p>
      <p className={styles.policyLead}>{lead}</p>
    </>
  );
}
