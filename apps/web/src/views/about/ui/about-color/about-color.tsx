import { brandColors } from '../../model/colors';
import styles from '../about-page.module.scss';
import { AboutAside } from '../about-section/about-aside';
import { AboutSection } from '../about-section/about-section';
import { AboutText } from '../about-section/about-text';
import { ColorItem } from './color-item';

export function AboutColor() {
  return (
    <AboutSection id="about-color" title="2. 색은 어떻게 정했나요?">
      <AboutText>
        하늘색은 맑은 하늘에 날려 보낸 종이비행기에서 가져왔어요. 고맙다는 말이 무겁지 않고, 맑고
        가볍게 닿기를 바랐어요. 색은 최소한으로 사용했어요. 하늘색과 흰색을 바탕으로, 꼭 필요한
        곳에만 포인트 색을 더했어요.
      </AboutText>
      <AboutAside>
        앱 화면 폭은 처음 640px에서 600px로 줄였어요. 휴대폰 화면과 PC 화면이 더 비슷하게 보이도록
        하기 위해서예요.
      </AboutAside>
      <ul className={styles.aboutColors}>
        {brandColors.map((color) => (
          <ColorItem key={color.swatch} color={color} />
        ))}
      </ul>
    </AboutSection>
  );
}
