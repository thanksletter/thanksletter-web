import { StateView } from '@thanksletter/ui';

type ContactEmptyProps = { hidden: boolean };

export function ContactEmpty({ hidden }: ContactEmptyProps) {
  return <StateView compact hidden={hidden} body="찾는 사람이 없어요" />;
}
