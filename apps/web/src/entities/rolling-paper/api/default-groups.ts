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
];
