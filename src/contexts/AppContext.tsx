import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

interface AppContextType {
  darkMode: boolean;
  toggleDarkMode: () => void;
  tipoCambio: number;
  setTipoCambio: (v: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [darkMode, setDarkMode] = useState(() => {
    const stored = localStorage.getItem('tradecore_dark');
    return stored !== null ? stored === 'true' : true; // oscuro por defecto
  });

  const [tipoCambio, setTipoCambioState] = useState(() => {
    const stored = localStorage.getItem('tradecore_tipo_cambio');
    return stored ? parseFloat(stored) : 1200;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('tradecore_dark', String(darkMode));
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((d) => !d);

  const setTipoCambio = (v: number) => {
    setTipoCambioState(v);
    localStorage.setItem('tradecore_tipo_cambio', String(v));
  };

  return (
    <AppContext.Provider value={{ darkMode, toggleDarkMode, tipoCambio, setTipoCambio }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}
