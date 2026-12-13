import type { DoneContent } from '../../model/done-content';

type DoneTitleProps = { done: DoneContent };

export function DoneTitle({ done }: DoneTitleProps) {
  if (done.welcome) {
    return (
      <>
        {done.name} 님,
        <br />
        가입을 환영해요
      </>
    );
  }
  return (
    <>
      번호 인증이
      <br />
      완료됐어요
    </>
  );
}
