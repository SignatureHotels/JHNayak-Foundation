import { createContext, useContext, useState, ReactNode, useMemo } from 'react';

interface NavigationSyncContextType {
  activeTicker: string | null;
  setActiveTicker: (ticker: string | null) => void;
}

const NavigationSyncContext = createContext<NavigationSyncContextType>({
  activeTicker: null,
  setActiveTicker: () => {
    // Default no-op
  },
});

export const NavigationSyncProvider = ({ children }: { children: ReactNode }) => {
  const [activeTicker, setActiveTicker] = useState<string | null>(null);

  const value = useMemo(() => ({
    activeTicker,
    setActiveTicker
  }), [activeTicker]);

  return (
    <NavigationSyncContext.Provider value={value}>
      {children}
    </NavigationSyncContext.Provider>
  );
};

export const useNavigationSync = () => {
  return useContext(NavigationSyncContext);
};
