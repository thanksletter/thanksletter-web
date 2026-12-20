import { readMemberValue, writeMemberValue } from './member-store';

export const hasServerFields = () => readMemberValue<boolean>('server-fields', () => false);

export const markServerFields = (supported: boolean) =>
  writeMemberValue('server-fields', supported);
