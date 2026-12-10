import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, setAuthToken, clearAuthToken, getAuthToken } from '../services/api';
import { DEMO_MODE } from '../config/demo';
import { disablePushForThisDevice } from '../services/push';

const AuthContext = createContext(undefined);

export const DEMO_CREDENTIALS = {
  SUPER_ADMIN: { username: 'superadmin', label: 'Super Admin', name: 'Prof. Rajesh K. Sharma' },
  ADMIN: { username: 'admin.02', label: 'Admin (L1)', name: 'Er. Santosh Dewangan' },
  MENTOR: { username: 'mentor.odisha', label: 'Mentor (Odisha)', name: 'State Mentor · Odisha' },
  REG_DESK: { username: 'regdesk.02', label: 'Reg. Desk 02', name: 'Registration Desk 02' },
  VOLUNTEER: { username: 'volunteer.01', label: 'Volunteer', name: 'Riya Deshmukh (Volunteer)' },
  JUDGE: { username: 'judge.panelb.01', label: 'Judge (Panel B)', name: 'Dr. Evaluation Expert B-1' },
  HELPDESK: { username: 'helpdesk.nsahu', label: 'Helpdesk Support', name: 'Nikhil Sahu' },
  STUDENT: { username: 'NCSC-CG-0142', label: 'Student Participant', name: 'Aarav Patel (DPS Raipur)' }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const userData = await api.getMe();
      setUser(userData);
    } catch (err) {
      console.warn('Session expired or invalid:', err);
      clearAuthToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (username, password, totpToken) => {
    const res = await api.login({ username, password, totpToken });
    if (res.accessToken) {
      setAuthToken(res.accessToken);
      setUser(res.user);
    }
    return res;
  };

  const logout = () => {
    const token = getAuthToken();
    clearAuthToken();
    setUser(null);
    // Stop this device getting the signed-out user's notifications (shared phones / desk PCs).
    disablePushForThisDevice(token);
  };

  const fastSwitchRole = async (role) => {
    if (!DEMO_MODE) return;
    setLoading(true);
    try {
      const demoUser = DEMO_CREDENTIALS[role];
      const res = await api.login({
        username: demoUser.username,
        password: 'ncsc@2026',
        totpToken: '123456'
      });
      if (res.accessToken) {
        setAuthToken(res.accessToken);
        setUser(res.user);
      }
    } catch (error) {
      console.error('Fast switch failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, fastSwitchRole, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
