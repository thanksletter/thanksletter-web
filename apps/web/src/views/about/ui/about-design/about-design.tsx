import { designShots } from '../../model/shots';
import { AboutSection } from '../about-section/about-section';
import { AboutText } from '../about-section/about-text';
import { AboutShots } from '../about-shots/about-shots';

export function AboutDesign() {
  return (
    <AboutSection id="about-design" title="4. 디자인에 담은 고민">
      <AboutText>
        색은 가장 오래 고민한 부분이에요. 처음 랜딩은 어두운 배경에 연말 분위기의 사진을 사용했어요.
        서비스의 방향이 연말에서 일상으로 바뀌면서, 고맙다는 말이 무겁지 않게 닿을 수 있도록
        하늘색과 흰색의 밝은 톤으로 다시 정리했어요. 진한 원색은 사용하지 않고 은은한 파스텔만
        더했으며, 빨간색은 마음이 담긴 하트 한 곳에만 남겨 두었어요.
      </AboutText>
      <AboutText follow>
        브랜드도 처음과 많이 달라졌어요. 처음에는 "Thanks."라는 글자 로고 하나만 있었고, 헤더 메뉴도
        글자로만 이루어져 있었어요. 지금은 서비스 이름을 "Thanks Letter"로 정하고, 편지를 실은
        종이비행기 마크를 이름 앞에 함께 두었어요. 헤더의 편지함과 롤링 페이퍼 메뉴는 같은 하늘색
        톤의 아이콘 그림으로 변경했고, 브라우저 탭에도 같은 마크를 넣었어요.
      </AboutText>
      <AboutShots shots={designShots} />
    </AboutSection>
  );
}
