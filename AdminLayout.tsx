import { ExternalLink, Loader2, LogOut, Moon, Sun, Type } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';

import { ENTITIES } from '@/admin/config';
import { Button } from '@/components/ui/button';
import { jet } from '@/lib/jet';
import { useTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';

const NAV_CLASS = 'flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150';

function navClass({ isActive }: { isActive: boolean }): string {
  return cn(
    NAV_CLASS,
    isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent hover:text-foreground',
  );
}

export function AdminLayout(): React.ReactNode {
  const [status, setStatus] = useState<'checking' | 'authenticated' | 'anonymous'>('checking');
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();

  useEffect(() => {
    let cancelled = false;
    jet.auth
      .isAuthenticated()
      .then((response) => {
        if (!cancelled) setStatus(response.authenticated ? 'authenticated' : 'anonymous');
      })
      .catch(() => {
        if (!cancelled) setStatus('anonymous');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const logout = async (): Promise<void> => {
    await jet.auth.logout();
    navigate('/login');
  };

  if (status === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (status === 'anonymous') return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-3 px-4">
          <Link to="/admin" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary font-display text-xs text-primary-foreground">
              BR
            </span>
            <span className="font-display text-xs tracking-widest">ADMIN</span>
          </Link>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/">
                <ExternalLink className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Ver site</span>
              </Link>
            </Button>
            <Button variant="ghost" size="icon" onClick={toggle} aria-label="Alternar tema">
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => void logout()}>
              <LogOut className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">Sair</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row">
        <nav className="flex gap-1 overflow-x-auto border-b p-3 lg:min-h-[calc(100vh-4rem)] lg:w-60 lg:flex-col lg:border-b-0 lg:border-r lg:p-4">
          {ENTITIES.map((entity) => (
            <NavLink key={entity.slug} to={`/admin/${entity.slug}`} className={navClass}>
              <entity.icon className="h-4 w-4" strokeWidth={1.5} />
              {entity.title}
            </NavLink>
          ))}
          <NavLink to="/admin/textos" className={navClass}>
            <Type className="h-4 w-4" strokeWidth={1.5} />
            Textos do site
          </NavLink>
        </nav>
        <main className="min-w-0 flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
