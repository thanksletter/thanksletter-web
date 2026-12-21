import { writeMemberValue } from './member-store';
import { readJSON, writeJSON } from './store';

const SERVER_FIELDS_KEY = 'thanksletter.server-fields';

let checked = false;

export const hasServerFields = () => readJSON<boolean>(SERVER_FIELDS_KEY, () => false);

export const isServerFieldsChecked = () => checked;

export function beginServerFieldsCheck() {
  checked = false;
}

export function markServerFields(supported: boolean) {
  checked = true;
  if (!supported) writeMemberValue('unsent-memo', []);
  return writeJSON(SERVER_FIELDS_KEY, supported);
}
