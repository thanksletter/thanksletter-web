import { characterBuilds, iconBuilds, planeBuilds } from '../../model/builds';
import { AboutAside } from '../about-section/about-aside';
import { AboutSection } from '../about-section/about-section';
import { AboutText } from '../about-section/about-text';
import { BuildList } from './build-list';

export function AboutPlane() {
  return (
    <AboutSection id="about-plane" title="3. 캐릭터는 어떻게 나왔나요?">
      <AboutText>
        편지지는 고마운 마음을 적을 때 가장 먼저 떠오르는 종이예요. 메신저보다 진심이 더 담기고,
        오래 남는 느낌이 있어요. 다만 편지를 직접 건네기는 쑥스러울 수 있어서, 하고 싶은 말을 접어
        날려 보내는 모습을 떠올렸어요. 꾹꾹 눌러 담은 마음도 종이비행기에 실으면 조금은 가볍게 건넬
        수 있다고 생각했어요. 로고에는 편지를 실은 종이비행기를 그렸고, 캐릭터는 그 비행기에 표정을
        더해 만들었어요.
      </AboutText>
      <AboutAside>
        비행기 뒤의 점선 경로에는 작은 고리가 하나 있어요. 고리가 비행기 옆으로 튀어나와 보여서,
        꼬리 뒤에서 시작하도록 여러 차례 다시 그렸어요.
      </AboutAside>
      <BuildList builds={planeBuilds} />
      <AboutText follow>
        캐릭터는 사용되는 자리에 따라 모습이 조금씩 달라요. 편지를 소개할 때는 편지를, 롤링 페이퍼를
        소개할 때는 포스트잇을 싣고 날아가요. 헤더의 편지함과 롤링 페이퍼 아이콘, 브라우저 탭
        아이콘도 같은 하늘색 톤과 부드러운 입체감으로 맞췄어요.
      </AboutText>
      <BuildList builds={characterBuilds} />
      <BuildList builds={iconBuilds} />
    </AboutSection>
  );
}
