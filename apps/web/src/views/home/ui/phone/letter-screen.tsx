import styles from '../home-page.module.scss';

export function LetterScreen() {
  return (
    <>
      <p className={styles.screenTitle}>채원에게</p>
      <div className={styles.paper}>
        <p className={styles.paperText}>
          봄에 이사할 때 퇴근하고 바로 와서 짐 같이 싸 줘서 정말 고마웠어. 그날 먹은 짜장면 맛은
          아직도 기억나. 다음엔 내가 맛있는 거 살게!
        </p>
        <span className={styles.paperHeart}>♥</span>
      </div>
      <p className={styles.screenSign}>지민 드림</p>
      <span className={styles.screenBtn}>보내기</span>
    </>
  );
}
