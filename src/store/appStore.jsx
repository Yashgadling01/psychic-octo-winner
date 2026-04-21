import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AppContext = createContext(null);

const STORAGE_KEY = 'smis_meetings_v2';
const SETTINGS_KEY = 'smis_settings_v2';

const defaultSettings = {
  darkMode: true,
  accent: 'teal',
  geminiApiKey: '',
  googleCalendarEnabled: false,
};

export function AppProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    } catch { return defaultSettings; }
  });

  const [meetings, setMeetings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedMeetingId, setSelectedMeetingId] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(meetings));
  }, [meetings]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    const root = document.documentElement;
    root.setAttribute('data-theme', settings.darkMode ? 'dark' : 'light');
    root.setAttribute('data-accent', settings.accent);
  }, [settings]);

  const updateSetting = useCallback((key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  }, []);

  const addMeeting = useCallback((meeting) => {
    const newMeeting = { ...meeting, id: Date.now().toString(), createdAt: new Date().toISOString() };
    setMeetings(prev => [newMeeting, ...prev]);
    return newMeeting;
  }, []);

  const updateMeeting = useCallback((id, updates) => {
    setMeetings(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  }, []);

  const deleteMeeting = useCallback((id) => {
    setMeetings(prev => prev.filter(m => m.id !== id));
  }, []);

  const toggleActionItem = useCallback((meetingId, itemIndex) => {
    setMeetings(prev => prev.map(m => {
      if (m.id !== meetingId) return m;
      const items = [...(m.actionItems || [])];
      items[itemIndex] = { ...items[itemIndex], done: !items[itemIndex].done };
      return { ...m, actionItems: items };
    }));
  }, []);

  const navigateTo = useCallback((page, meetingId = null) => {
    setCurrentPage(page);
    if (meetingId) setSelectedMeetingId(meetingId);
  }, []);

  const selectedMeeting = meetings.find(m => m.id === selectedMeetingId) || null;

  return (
    <AppContext.Provider value={{
      settings, updateSetting,
      meetings, addMeeting, updateMeeting, deleteMeeting, toggleActionItem,
      currentPage, navigateTo, selectedMeeting, selectedMeetingId, setSelectedMeetingId,
      processing, setProcessing, processingStep, setProcessingStep,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
