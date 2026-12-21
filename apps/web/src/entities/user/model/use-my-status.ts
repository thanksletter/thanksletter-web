import { useQuery } from '@tanstack/react-query';

import { readUserSeq } from '../api/demo-user';
import { myProfileQuery } from '../api/profile-image-api';

export function useMyStatus() {
  const { data } = useQuery({ ...myProfileQuery(), enabled: readUserSeq() !== undefined });
  return data?.statusMessage ?? '';
}
