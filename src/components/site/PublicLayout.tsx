import { Loader2 } from 'lucide-react';
import { Outlet } from 'react-router-dom';

import { SiteHeader } from '@/components/site/SiteHeader';
import { Button } from '@/components/ui/button';
import { LeagueProvider, useLeagueState } from '@/lib/league';

function LeagueGate(): React.ReactNode {
  const { status, error, reload } = useLeagueState();

  if (status === 'loading') {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-muted-foreground">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Carregando liga...
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <p className="text-sm text-muted-foreground">{error}</p>
        <Button variant="outline" onClick={reload}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  return <Outlet />;
}

export function PublicLayout(): React.ReactNode {
  return (
    <div className="min-h-screen">
      <LeagueProvider>
        <SiteHeader />
        <LeagueGate />
      </LeagueProvider>
      <footer className="border-t py-8 text-center text-xs text-muted-foreground">
        BR Rankings · Liga competitiva de Blue Lock: Rivals
      </footer>
    </div>
  );
}
