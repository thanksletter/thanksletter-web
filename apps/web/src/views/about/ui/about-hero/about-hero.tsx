import styles from '../about-page.module.scss';

export function AboutHero() {
  return (
    <section className={styles.aboutHero}>
      <h1 className={styles.aboutTitle}>서비스 소개</h1>
      <p className={styles.aboutLead}>
        Thanks Letter는 세 사람이 함께 만들기 시작했어요. 두 사람은 회사에 다니는 직장인이고, 한
        사람은 취업을 준비하고 있어요. 고맙다는 말을 조금 더 쉽게 전할 수 있으면 좋겠다는 생각
        하나로 "함께 만들어 보자"며 모였어요. 회사 일과 병행하며 기획하고 디자인하는 일은 예상보다
        빠듯했어요. 그럴 때마다 취업을 준비하는 친구가 궂은일을 많이 맡아 준 덕분에 여기까지 올 수
        있었어요. 이 자리를 빌려 진심으로 고마움을 전해요. 아래에는 만드는 동안 고민했던 내용을
        정리했어요.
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
