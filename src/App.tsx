import React, { useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRouter from './routes';
import { Toaster } from './components/Toast';
import ScrollToTop from './components/ScrollToTop';
import Launcher from './components/Launcher';
import { LauncherProvider, useLauncher } from './context/LauncherContext';
import './styles/variables.css';

const AppContent: React.FC = () => {
  const [showLauncher, setShowLauncher] = useState(true);
  const { setLauncherFinished } = useLauncher();

  const handleLauncherFinished = () => {
    setShowLauncher(false);
    setLauncherFinished(true);
  };

  return (
    <BrowserRouter>
      {showLauncher && <Launcher onFinished={handleLauncherFinished} />}
      <ScrollToTop />
      <AppRouter />
      <Toaster />
    </BrowserRouter>
  );
};

const App: React.FC = () => {
  return (
    <LauncherProvider>
      <AppContent />
    </LauncherProvider>
  );
};

export default App;
