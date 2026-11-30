import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { getErrorMessage, loadLeagueData } from '@/lib/api';
import type { LeagueData } from '@/lib/types';

interface LeagueState {
  status: 'loading' | 'error' | 'ready';
  data: LeagueData | null;
  error: string | null;
}

interface LeagueContextValue extends LeagueState {
  reload: () => void;
}

const LeagueContext = createContext<LeagueContextValue | null>(null);

export function LeagueProvider({ children }: { children: ReactNode }): ReactNode {
  const [state, setState] = useState<LeagueState>({ status: 'loading', data: null, error: null });

  const load = useCallback(async (): Promise<void> => {
    setState({ status: 'loading', data: null, error: null });
    try {
      const data = await loadLeagueData();
      setState({ status: 'ready', data, error: null });
    } catch (error) {
      setState({ status: 'error', data: null, error: getErrorMessage(error) });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const value = useMemo<LeagueContextValue>(() => ({ ...state, reload: () => void load() }), [state, load]);

  return <LeagueContext.Provider value={value}>{children}</LeagueContext.Provider>;
}

export function useLeagueState(): LeagueContextValue {
  const context = useContext(LeagueContext);
  if (!context) throw new Error('useLeagueState must be used inside LeagueProvider');
  return context;
}

export function useLeague(): LeagueData {
  const { data } = useLeagueState();
  if (!data) throw new Error('League data is not ready');
  return data;
}
