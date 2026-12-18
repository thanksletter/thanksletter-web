import { readJSON, writeJSON } from '@/shared/lib/store';

const ORDER_KEY = 'thanksletter.demo.paper-order';

export const readPaperOrder = () => readJSON<string[]>(ORDER_KEY, () => [], Array.isArray);

export const savePaperOrder = (keys: string[]) => writeJSON(ORDER_KEY, keys);
