import { use } from 'react';

import { AuthContext } from '../Auth.context';

export function useAuth() {
  return use(AuthContext);
}
