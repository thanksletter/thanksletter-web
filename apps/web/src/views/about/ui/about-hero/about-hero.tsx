import styles from '../about-page.module.scss';

export function AboutHero() {
  return (
    <section className={styles.aboutHero}>
      <h1 className={styles.aboutTitle}>서비스 소개</h1>
      <p className={styles.aboutLead}>
        Thanks Letter는 세 명의 친구가 모여 시작한 프로젝트예요. 두 명은 회사에 다니고 있고, 한 명은
        취업을 준비하고 있어요. 고마운 마음을 조금 더 쉽게 전할 수 있는 서비스가 있으면 좋겠다는
        생각에서 가볍게 시작했어요.
      </p>
      <p className={styles.aboutLead}>
        막상 회사 일과 병행하면서 서비스를 만드는 게 생각만큼 쉽지는 않았어요. 그 과정에서 취업을
        준비하는 친구가 여러 궂은일을 도맡아 준 덕분에 여기까지 올 수 있었어요. 평소에는 쑥스러워서
        잘 표현하지 못했는데, 이 글을 빌려 고맙다는 말을 전하고 싶네요.
      </p>
      <p className={styles.aboutLead}>
        아래에는 Thanks Letter를 만들면서 어떤 고민을 했는지, 그리고 그 고민들을 어떻게 풀어
        나갔는지 담아 봤어요.
      </p>
      <img
        className={styles.aboutHeroPlane}
        src="/images/mascot/plane-happy.svg"
        alt=""
        width="740"
        height="256"
      />
    </section>
  );
}
