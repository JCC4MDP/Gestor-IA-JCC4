import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Sentencia, AppNotification, AppSettings, CaseStatus } from '../types';
import { saveFileToDB } from '../services/db';

interface AppContextType {
  sentencias: Sentencia[];
  addSentencia: (sentencia: Sentencia, file: File) => Promise<void>;
  apiKey: string | null;
  setApiKey: (key: string) => void;
  isLoading: boolean;
  notifications: AppNotification[];
  addNotification: (title: string, message: string, type: 'info' | 'success' | 'error') => void;
  markNotificationsRead: () => void;
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;
}

const DEFAULT_SETTINGS: AppSettings = {
    courtName: 'JCC4MDP',
    judgeName: 'Dr. Usuario',
    accentColor: 'blue'
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [sentencias, setSentencias] = useState<Sentencia[]>([]);
  const [apiKey, setApiKeyState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    // Load data from localStorage
    const storedSentencias = localStorage.getItem('lexmind_sentencias');
    const storedKey = localStorage.getItem('lexmind_api_key');
    const storedSettings = localStorage.getItem('lexmind_settings');

    if (storedSentencias) {
      try {
        const parsed = JSON.parse(storedSentencias);
        // Backwards compatibility check for status
        const validated = parsed.map((s: any) => ({
            ...s,
            status: s.status || 'archive'
        }));
        setSentencias(validated);
      } catch (e) {
        console.error("Failed to parse stored sentencias", e);
      }
    }

    if (storedSettings) {
        try {
            setSettings(JSON.parse(storedSettings));
        } catch (e) { console.error(e); }
    }

    if (storedKey && storedKey.length > 5) { 
        setApiKeyState(storedKey);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem('lexmind_sentencias', JSON.stringify(sentencias));
      localStorage.setItem('lexmind_settings', JSON.stringify(settings));
    }
  }, [sentencias, settings, isLoading]);

  const setApiKey = (key: string) => {
    setApiKeyState(key);
    localStorage.setItem('lexmind_api_key', key);
  };

  const addSentencia = async (sentencia: Sentencia, file: File) => {
    try {
        await saveFileToDB(sentencia.id, file);
        setSentencias(prev => [sentencia, ...prev]);
        addNotification(
            'Carga Exitosa', 
            `El expediente ${sentencia.metadata.expediente} se cargó en ${sentencia.status === 'archive' ? 'Jurisprudencia' : 'Pendientes'}.`, 
            'success'
        );
    } catch (e) {
        console.error("Error saving file to IndexedDB", e);
        addNotification('Error de Carga', 'No se pudo guardar el archivo localmente.', 'error');
        throw e;
    }
  };

  const addNotification = (title: string, message: string, type: 'info' | 'success' | 'error') => {
      const newNotif: AppNotification = {
          id: crypto.randomUUID(),
          title,
          message,
          type,
          timestamp: Date.now(),
          read: false
      };
      setNotifications(prev => [newNotif, ...prev]);
  };

  const markNotificationsRead = () => {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const updateSettings = (newSettings: Partial<AppSettings>) => {
      setSettings(prev => ({ ...prev, ...newSettings }));
  };

  return (
    <AppContext.Provider value={{ 
        sentencias, 
        addSentencia, 
        apiKey, 
        setApiKey, 
        isLoading,
        notifications,
        addNotification,
        markNotificationsRead,
        settings,
        updateSettings
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};