import { use } from 'react';

import { ApiContext } from '../Api.context';

export function useApi() {
  return use(ApiContext);
}
