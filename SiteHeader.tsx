import { Lock, Menu, MessageCircle, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { useLeagueState } from '@/lib/league';
import { siteText } from '@/lib/siteTexts';
import { useTheme } from '@/lib/theme';
import { toExternalUrl } from '@/lib/url';
import { cn } from '@/lib/utils';

const DEFAULT_DISCORD_URL = 'https://discord.com/invite/zUFRkpuVf';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/competicoes', label: 'Competições', end: false },
  { to: '/tops', label: 'Tops', end: false },
  { to: '/regras', label: 'Regras', end: false },
];

export function SiteHeader(): React.ReactNode {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const { data } = useLeagueState();
  const settings = data?.settings ?? {};
  const discordUrl = toExternalUrl(settings['discord_url']) || DEFAULT_DISCORD_URL;
  const discordLabel = siteText(settings, 'cta_button_discord');

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary font-display text-xs text-primary-foreground">
            BR
          </span>
          <span className="hidden font-display text-xs tracking-widest sm:block">RANKINGS</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150',
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Button size="sm" asChild className="mr-1 hidden gap-2 sm:inline-flex">
            <a href={discordUrl} target="_blank" rel="noreferrer">
              <MessageCircle className="h-4 w-4" />
              {discordLabel}
            </a>
          </Button>
          <Button variant="ghost" size="icon" onClick={toggle} aria-label="Alternar tema">
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="icon" asChild aria-label="Acesso da organização">
            <Link to="/admin">
              <Lock className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label="Menu"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {open && (
        <nav className="container flex flex-col gap-1 pb-4 md:hidden">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-2.5 text-sm font-medium',
                  isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Button asChild className="mt-2 gap-2 sm:hidden">
            <a href={discordUrl} target="_blank" rel="noreferrer">
              <MessageCircle className="h-4 w-4" />
              {discordLabel}
            </a>
          </Button>
        </nav>
      )}
    </header>
  );
}
