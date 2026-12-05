import { designDetails } from '../../model/details';
import { DetailList } from '../about-details/detail-list';
import { AboutSection } from '../about-section/about-section';

export function AboutDetail() {
  return (
    <AboutSection id="about-detail" title="5-3. 세부 사항" sub>
      <DetailList items={designDetails} />
    </AboutSection>
  );
}
