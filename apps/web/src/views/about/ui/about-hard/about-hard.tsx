import { moreTmiCards, tmiCards } from '../../model/tmi';
import { AboutSection } from '../about-section/about-section';
import { AboutText } from '../about-section/about-text';
import { TmiGrid } from '../about-tmi/tmi-grid';
import { TmiMore } from '../about-tmi/tmi-more';

export function AboutHard() {
  return (
    <AboutSection id="about-hard" title="6. 무엇이 가장 어려웠나요?">
      <AboutText>
        돌아보면 쉬운 일은 하나도 없었지만, 그중에서도 디자인과 작업 속도가 가장 어려웠어요.
      </AboutText>
      <AboutText>
        사실 저희 세 사람 중에 디자이너는 없어요. 버튼 하나의 위치나 하늘색의 농도처럼 작은 부분까지
        정답을 알 수 없어서 오랫동안 고민했어요. 잘 만든 서비스를 참고하며 시안을 두세 개씩 만들고,
        나란히 비교한 뒤 선택했어요.
      </AboutText>
      <AboutText>
        빠르게 의견을 받고 고치는 주기를 유지하는 일도 쉽지 않았어요. 적은 인원으로 기획, 디자인,
        개발, 홍보까지 모두 맡다 보니, 하나를 고치는 동안 다른 일이 밀리기 일쑤였어요.
      </AboutText>
      <AboutText>
        아래 기준도 처음부터 정해 둔 것이 아니에요. 직접 사용해 보며 불편했던 점을 하나씩 수정하다
        보니 생긴 규칙이에요.
      </AboutText>
      <TmiGrid cards={tmiCards} />
      <TmiMore cards={moreTmiCards} />
    </AboutSection>
  );
}
