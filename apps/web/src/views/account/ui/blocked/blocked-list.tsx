import { ui } from '@thanksletter/ui';

import { useBlocked } from '@/features/unblock-user';

import { BlockedEmpty } from './blocked-empty';
import { BlockedRow } from './blocked-row';

export function BlockedList() {
  const { items, release } = useBlocked();
  return (
    <>
      <div className={ui.list} hidden={items.length === 0}>
        {items.map((person) => (
          <BlockedRow key={person.id} person={person} onUnblock={() => release(person)} />
        ))}
      </div>
      <BlockedEmpty hidden={items.length > 0} />
    </>
  );
}
