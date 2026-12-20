import { readJSON, writeJSON } from './store';

const SERVER_FIELDS_KEY = 'thanksletter.server-fields';

export const hasServerFields = () => readJSON<boolean>(SERVER_FIELDS_KEY, () => false);

export const markServerFields = (supported: boolean) => writeJSON(SERVER_FIELDS_KEY, supported);
