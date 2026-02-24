import React, { createContext, useContext, useState, ReactNode } from 'react';

interface LauncherContextType {
  isLauncherFinished: boolean;
  setLauncherFinished: (finished: boolean) => void;
}

const LauncherContext = createContext<LauncherContextType | undefined>(undefined);

export const LauncherProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isLauncherFinished, setLauncherFinished] = useState(false);

  return (
    <LauncherContext.Provider value={{ isLauncherFinished, setLauncherFinished }}>
      {children}
    </LauncherContext.Provider>
  );
};

export const useLauncher = () => {
  const context = useContext(LauncherContext);
  if (context === undefined) {
    throw new Error('useLauncher must be used within a LauncherProvider');
  }
  return context;
};




















