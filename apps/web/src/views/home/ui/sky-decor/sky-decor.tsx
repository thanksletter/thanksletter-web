import { Cloud, type CloudKind } from './cloud';
import { Orb, type OrbSide } from './orb';

type SkyDecorProps = {
  orbs: OrbSide[];
  clouds: CloudKind[];
};

export function SkyDecor({ orbs, clouds }: SkyDecorProps) {
  return (
    <>
      {orbs.map((side) => (
        <Orb key={side} side={side} />
      ))}
      {clouds.map((kind) => (
        <Cloud key={kind} kind={kind} />
      ))}
    </>
  );
}
