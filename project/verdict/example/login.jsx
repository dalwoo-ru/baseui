import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Card } from '../../../src/components/Card.jsx';
import { Form } from '../../../src/components/Form.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
import { PasswordInput } from '../../../src/components/PasswordInput.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { go } from './util.js';
import { useStore } from './store.jsx';
import { USERS, PASSWORD } from './data.js';

/** The sign-in. The demo keeps the account filled in, so a click is enough; another address of the team signs in as another person. */
export function Login() {
  const store = useStore();
  const [email, setEmail] = useState(USERS[0].email);
  const [password, setPassword] = useState(PASSWORD);
  const [error, setError] = useState({});
  const submit = () => {
    const user = USERS.find((u) => u.email === email.trim().toLowerCase());
    if (!user) { setError({ email: 'Такого пользователя нет в команде' }); return; }
    if (password !== PASSWORD) { setError({ password: 'Пароль не подходит' }); return; }
    store.login(user.id);
    go('/requests');
  };
  return (
    <main className="vd-login">
      <div className="vd-login__box"><Card variant="surface" padding={6}>
        <Stack relation="group">
          <span className="vd-mark" aria-hidden="true"><Icon name="Check" size={20} weight={3} /></span>
          <h1 className="vd-h2">Вход в Вердикт</h1>
          <Form onSubmit={submit} data-test-id="login-form">
            <TextInput label="Почта" type="text" value={email} onChange={(e) => { setEmail(e.target.value); setError({}); }} status={error.email ? 'error' : undefined} caption={error.email} validate={(v) => (v.trim() ? null : 'Введите почту')} data-test-id="login-email" />
            <PasswordInput label="Пароль" value={password} onChange={(e) => { setPassword(e.target.value); setError({}); }} status={error.password ? 'error' : undefined} caption={error.password} validate={(v) => (v ? null : 'Введите пароль')} data-test-id="login-password" />
            <Button variant="primary" size="lg" type="submit" label="Войти" data-test-id="login-submit" />
          </Form>
        </Stack>
      </Card></div>
    </main>
  );
}
