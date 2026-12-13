import { CheckIcon, ui } from '@thanksletter/ui';

type FriendRequestCheckProps = { checked: boolean; onChange: (checked: boolean) => void };

export function FriendRequestCheck({ checked, onChange }: FriendRequestCheckProps) {
  return (
    <label className={ui.check}>
      <input
        className={ui.checkControl}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className={ui.checkBox} aria-hidden="true">
        <CheckIcon />
      </span>
      친구 요청 보내기
    </label>
  );
}
