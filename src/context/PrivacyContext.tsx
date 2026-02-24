import React, { createContext, useContext, useState, useEffect } from 'react';
import storage from '@/utils/storage';
import { StorageKeys } from '@/types';

interface PrivacyContextType {
  isPrivacyMode: boolean;
  togglePrivacyMode: () => void;
}

const PrivacyContext = createContext<PrivacyContextType | undefined>(undefined);

export const PrivacyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isPrivacyMode, setIsPrivacyMode] = useState<boolean>(false);

  useEffect(() => {
    // 初始化时从 storage 读取
    const savedMode = storage.getItem<boolean>(StorageKeys.IS_PRIVACY_MODE);
    if (savedMode !== null) {
      setIsPrivacyMode(savedMode);
    }
  }, []);

  const togglePrivacyMode = () => {
    setIsPrivacyMode((prev) => {
      const newValue = !prev;
      storage.setItem(StorageKeys.IS_PRIVACY_MODE, newValue);
      return newValue;
    });
  };

  return (
    <PrivacyContext.Provider value={{ isPrivacyMode, togglePrivacyMode }}>
      {children}
    </PrivacyContext.Provider>
  );
};

export const usePrivacy = () => {
  const context = useContext(PrivacyContext);
  if (!context) {
    throw new Error('usePrivacy must be used within a PrivacyProvider');
  }
  return context;
};






















