import { faces } from '../../model/faces';
import styles from '../home-page.module.scss';
import { FaceAvatar } from './face-avatar';

export function BoardPeople() {
  return (
    <p className={styles.boardPeople}>
      <span className={styles.faces} aria-hidden="true">
        {faces.map((face, index) => (
          <FaceAvatar key={index} face={face} />
        ))}
      </span>
      외 3명이 함께했어요
    </p>
  );
}
