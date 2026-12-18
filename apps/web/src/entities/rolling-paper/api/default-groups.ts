import { type RollingGroup } from '../model/group';

export const DEFAULT_GROUPS: RollingGroup[] = [
  {
    id: 'g-dev',
    name: '개발팀',
    owner: 'mine',
    members: ['mine', 'f-doyun', 'f-hajun', 'f-minjun'],
  },
  { id: 'g-book', name: '독서 모임', owner: 'f-sua', members: ['f-sua', 'mine', 'f-jimin'] },
  {
    id: 'g-climb',
    name: '클라이밍 모임',
    owner: 'f-minjun',
    members: ['f-minjun', 'f-seoyeon', 'f-jimin'],
  },
  {
    id: 'g-study',
    name: '영어 스터디',
    owner: 'f-seoyeon',
    members: ['f-seoyeon', 'f-sua', 'f-hajun', 'f-doyun'],
  },
  { id: 'g-family', name: '우리 가족', owner: 'f-jimin', members: ['f-jimin', 'f-sua'] },
  { id: 'g-run', name: '러닝 크루', owner: 'f-hajun', members: ['f-hajun', 'f-minjun', 'f-doyun'] },
  { id: 'g-cook', name: '요리 동호회', owner: 'f-sua', members: ['f-sua', 'f-jimin', 'f-seoyeon'] },
  { id: 'g-trip', name: '제주 여행', owner: 'f-doyun', members: ['f-doyun', 'f-hajun'] },
  {
    id: 'g-movie',
    name: '영화 모임',
    owner: 'f-jimin',
    members: ['f-jimin', 'f-minjun', 'f-sua', 'f-seoyeon'],
  },
  {
    id: 'g-design',
    name: '디자인 스터디',
    owner: 'f-seoyeon',
    members: ['f-seoyeon', 'f-doyun', 'f-jimin'],
  },
  {
    id: 'g-alumni',
    name: '고등학교 동창',
    owner: 'f-minjun',
    members: ['f-minjun', 'f-hajun', 'f-sua', 'f-jimin', 'f-doyun'],
  },
  { id: 'g-board', name: '보드게임 모임', owner: 'f-hajun', members: ['f-hajun', 'f-seoyeon'] },
];
