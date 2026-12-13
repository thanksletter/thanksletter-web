import { createGroupPaper as requestGroupPaper, type PaperBg } from '@/entities/rolling-paper';

type NewGroupPaper = {
  name: string;
  background: PaperBg;
  password: string;
  desc: string;
};

export async function createGroupPaper({ name, background, password, desc }: NewGroupPaper) {
  const groupId = await requestGroupPaper({ title: name, desc, background, password });
  return {
    groupId,
    message: `${name} 롤링 페이퍼를 만들었어요. 멤버들이 포스트잇을 붙일 수 있어요.`,
  };
}
