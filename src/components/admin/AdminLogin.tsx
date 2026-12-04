import { FC, FormEvent, useState } from 'react';
import { Div, FormItem, Input, Button, FormStatus, Title, Text } from '@vkontakte/vkui';
import { authApi } from '../../api';

export interface AdminLoginProps {
  onSuccess?: () => void;
}

/**
 * Форма входа администратора (Supabase Auth: email + пароль).
 */
export const AdminLogin: FC<AdminLoginProps> = ({ onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await authApi.signIn(email.trim(), password);
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось войти');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Div className="admin-login">
      <Title level="2" weight="2">
        Вход в админ-панель
      </Title>
      <Text>Используйте учётную запись администратора Supabase (email и пароль).</Text>
      <form onSubmit={handleSubmit}>
        <FormItem top="Email">
          <Input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@example.com"
            required
          />
        </FormItem>
        <FormItem top="Пароль">
          <Input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </FormItem>
        {error && <FormStatus mode="error">{error}</FormStatus>}
        <FormItem>
          <Button type="submit" size="l" stretched loading={loading}>
            Войти
          </Button>
        </FormItem>
      </form>
    </Div>
  );
};
