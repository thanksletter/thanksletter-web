import type { CreateDialogClasses, CreateFormView } from '../model/create-form-view';
import { FriendPick } from './friend-pick';

type FriendPickListProps = {
  form: CreateFormView;
  statusOf: (friendId: string) => string;
  classes: CreateDialogClasses;
};

export function FriendPickList({ form, statusOf, classes }: FriendPickListProps) {
  return (
    <div className={classes.list}>
      {form.friends.map((friend) => (
        <FriendPick
          key={friend.id}
          name={friend.name}
          tone={friend.tone}
          sub={statusOf(friend.id)}
          checked={form.picked.includes(friend.id)}
          onToggle={(checked) => form.togglePick(friend.id, checked)}
          rowClassName={classes.row}
          nameClassName={classes.name}
        />
      ))}
    </div>
  );
}
