import { keepSiteMark } from '@/shared/lib/site-history';

import type { Step } from './verify-config';

export const stepOf = (state: unknown): Step | undefined =>
  (state as { step?: Step } | null)?.step ?? undefined;

export const historyStep = () => stepOf(history.state);

export const pushStep = (step: Step) => history.pushState(keepSiteMark({ step }), '');

export const replaceStep = (step: Step) => history.replaceState(keepSiteMark({ step }), '');
