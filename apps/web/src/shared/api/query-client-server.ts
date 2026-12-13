import 'server-only';

import { createQueryClient } from '@thanksletter/api';
import { cache } from 'react';

export const getServerQueryClient = cache(createQueryClient);
