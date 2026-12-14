import { startShots } from '../../model/shots';
import { AboutSection } from '../about-section/about-section';
import { AboutText } from '../about-section/about-text';
import { AboutShots } from '../about-shots/about-shots';

export function AboutStart() {
  return (
    <AboutSection id="about-start" title="1. 왜 만들었나요?">
      <AboutText>
        아침마다 밥을 차려 주는 엄마, 출근길에 잘 다녀오라고 인사해 주는 남편, 힘든 날 따뜻한 말을
        건네는 동료. 돌아보면 감사한 순간은 항상 곁에 있었어요. 하지만 고맙다는 말은 늘 다음으로
        미뤄왔어요. 메신저로 보내기에는 가벼운 느낌이고, 손편지를 쓰기에는 부담스럽고, 마음을 전할
        계기도 마땅하지 않기 때문이에요. 그래서 짧더라도 늦기 전에 고마움을 전할 수 있는 공간을
        만들었어요. 거창하지 않아도 괜찮아요. "그때 고마웠어" 한마디면 충분해요.
      </AboutText>
      <AboutShots shots={startShots} />
    </AboutSection>
  );
}
