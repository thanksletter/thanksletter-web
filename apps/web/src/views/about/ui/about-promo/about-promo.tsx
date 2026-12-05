import { promoDetails } from '../../model/details';
import { promoCardShots, promoComicShots } from '../../model/shots';
import { DetailList } from '../about-details/detail-list';
import { AboutSection } from '../about-section/about-section';
import { AboutText } from '../about-section/about-text';
import { AboutShots } from '../about-shots/about-shots';

export function AboutPromo() {
  return (
    <AboutSection id="about-promo" title="7. 어떻게 알리고 있나요?">
      <AboutText>
        서비스를 만드는 것만큼 어떻게 알릴지도 오래 고민했어요. 인스타그램과 커뮤니티도 후보였지만,
        저희에게는 시간도 비용도 넉넉하지 않았고 마케팅을 전문으로 하는 사람도 없었어요. 큰 투자를
        할 수 없는 상황에서 현실적인 선택지는 Threads와 주변 지인들이었어요. 그중 Threads를 먼저
        선택한 이유는 부담 없이 시작할 수 있어서예요. 이미지와 글만으로 간단하게 올릴 수 있고,
        팔로워가 많지 않아도 콘텐츠 자체로 빠르게 퍼질 수 있어요. 그래서 Threads에는 직접 기획한
        콘텐츠를 올리고, 저희가 어떻게 만들어 왔는지 솔직하게 공유하려고 해요.
      </AboutText>
      <DetailList items={promoDetails} />
      <AboutShots shots={promoCardShots} pair />
      <AboutShots shots={promoComicShots} />
    </AboutSection>
  );
}
