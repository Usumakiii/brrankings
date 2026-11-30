import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getErrorMessage } from '@/lib/api';
import { jet } from '@/lib/jet';

export function LoginPage(): React.ReactNode {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    jet.auth
      .isAuthenticated()
      .then((response) => {
        if (response.authenticated) navigate('/admin', { replace: true });
      })
      .catch(() => undefined);
  }, [navigate]);

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await jet.auth.loginViaEmailPassword(email, password);
      navigate('/admin', { replace: true });
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-4">
      <div className="hero-grid absolute inset-0" />
      <div className="hero-glow absolute inset-0" />
      <form
        onSubmit={(event) => void submit(event)}
        className="relative w-full max-w-sm space-y-5 rounded-3xl border bg-card p-6 shadow-xl sm:p-8"
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary font-display text-sm text-primary-foreground">
            BR
          </span>
          <h1 className="font-display text-base">Acesso da organização</h1>
          <p className="text-sm text-muted-foreground">Entre para gerenciar a liga.</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Senha</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Entrar
        </Button>
        <Button variant="ghost" className="w-full" asChild>
          <Link to="/">Voltar ao site</Link>
        </Button>
      </form>
    </div>
  );
}
