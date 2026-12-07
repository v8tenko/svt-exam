import { useAuth } from '../Auth/hooks/useAuth';
import { LoginForm } from './LoginForm/LoginForm';
import { Workspace } from './Workspace/Workspace';

export function Screen() {
  const { token } = useAuth();

  return token ? <Workspace /> : <LoginForm />;
}
