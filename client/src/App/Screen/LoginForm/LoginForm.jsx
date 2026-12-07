import { useState } from 'react';

import { useAuth } from '../../Auth/hooks/useAuth';
import { InlineForm } from '../../shared/InlineForm/InlineForm';
import { TextInput } from '../../shared/TextInput/TextInput';
import { Button } from '../../shared/Button/Button';

export function LoginForm() {
  const { login, error } = useAuth();
  const [token, setToken] = useState('');

  return (
    <InlineForm
      label="Токен доступа"
      inputId="token"
      error={error}
      onSubmit={() => login(token.trim())}
    >
      <TextInput
        id="token"
        type="password"
        autoComplete="off"
        required
        value={token}
        onChange={(e) => setToken(e.target.value)}
      />

      <Button type="submit">Войти</Button>
    </InlineForm>
  );
}
