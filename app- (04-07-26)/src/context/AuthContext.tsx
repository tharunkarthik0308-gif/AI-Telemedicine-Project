import React, { createContext, useContext, useState, useCallback } from 'react';

export type UserRole = 'patient' | 'doctor' | null;

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  specialization?: string;
  hospital?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: UserRole) => boolean;
  register: (name: string, email: string, password: string, role: UserRole) => boolean;
  logout: () => void;
  notifications: Notification[];
  addNotification: (notification: Notification) => void;
  markNotificationRead: (id: string) => void;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  read: boolean;
  timestamp: Date;
}

const AuthContext = createContext<AuthContextType | null>(null);


export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
  const savedUser = localStorage.getItem("user");
  return savedUser ? JSON.parse(savedUser) : null;
});
  const [notifications, setNotifications] = useState<Notification[]>([
    { id: '1', title: 'Appointment Confirmed', message: 'Your appointment with Dr. Sarah Chen is confirmed for Feb 18 at 10:00 AM', type: 'success', read: false, timestamp: new Date() },
    { id: '2', title: 'Health Alert', message: 'Your heart rate was elevated during last scan. Please consult your doctor.', type: 'warning', read: false, timestamp: new Date(Date.now() - 3600000) },
    { id: '3', title: 'Report Available', message: 'Your blood test report is now available for download.', type: 'info', read: true, timestamp: new Date(Date.now() - 7200000) },
  ]);

const login = useCallback(
  (email: string, password: string, role: UserRole): boolean => {

    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      setUser(JSON.parse(savedUser));
      return true;
    }

    return false;
  },
  []
);

  const register = useCallback((name: string, email: string, password: string, role: UserRole): boolean => {
    if (!name || !email || !password || !role) return false;
    const newUser: User = {
      id: Date.now().toString(),
      name,
      email,
      role,
      avatar:''
    };
    setUser(newUser);
    return true;
  }, []);

 const logout = useCallback(() => {
  setUser(null);
  localStorage.removeItem("user");
}, []);

  const addNotification = useCallback((notification: Notification) => {
    setNotifications(prev => [notification, ...prev]);
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      login,
      register,
      logout,
      notifications,
      addNotification,
      markNotificationRead,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
