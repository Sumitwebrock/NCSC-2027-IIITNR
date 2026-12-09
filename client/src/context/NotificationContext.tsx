import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { api } from '../services/api';
import { syncPushSubscription } from '../services/push';

export interface Toast {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
}

interface NotificationContextType {
  toasts: Toast[];
  addToast: (type: Toast['type'], title: string, message: string) => void;
  removeToast: (id: string) => void;
  liveCounters: {
    checkIns: number;
    tickets: number;
  };
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [liveCounters, setLiveCounters] = useState({ checkIns: 0, tickets: 0 });
  const { user } = useAuth();

  const addToast = (type: Toast['type'], title: string, message: string) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    const newToast: Toast = { id, type, title, message, timestamp: new Date() };
    setToasts((prev) => [newToast, ...prev].slice(0, 5));

    // Auto dismiss after 5 seconds
    setTimeout(() => {
      removeToast(id);
    }, 5000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Keep this device's push subscription registered to the signed-in user.
  useEffect(() => {
    if (user) syncPushSubscription().catch(() => {});
  }, [user?.id]);

  useEffect(() => {
    if (!user) return;

    // Connect to the Server-Sent Events stream with a short-lived ticket.
    // On drop, fetch a fresh ticket and reconnect with backoff.
    let eventSource: EventSource | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;
    let closed = false;

    const connect = async () => {
      if (closed) return;
      try {
        const { ticket } = await api.getRealtimeTicket();
        if (closed) return;
        eventSource = new EventSource(`/api/realtime/stream?ticket=${encodeURIComponent(ticket)}`);
        eventSource.onopen = () => { attempt = 0; };
        eventSource.onerror = () => {
          eventSource?.close();
          scheduleReconnect();
        };
        attachListeners(eventSource);
      } catch {
        scheduleReconnect();
      }
    };

    const scheduleReconnect = () => {
      if (closed) return;
      attempt += 1;
      const delay = Math.min(30000, 1000 * 2 ** Math.min(attempt, 5)) + Math.random() * 1000;
      retryTimer = setTimeout(connect, delay);
    };

    const attachListeners = (eventSource: EventSource) => {

    eventSource.addEventListener('CHECK_IN_EVENT', (e) => {
      try {
        const data = JSON.parse(e.data);
        setLiveCounters((c) => ({ ...c, checkIns: c.checkIns + 1 }));
        if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' || user.role === 'REG_DESK') {
          addToast('success', 'Participant Checked In', `${data.fullName} (${data.participantId}) · ${data.state}`);
        }
      } catch (err) {}
    });

    eventSource.addEventListener('TICKET_CREATED', (e) => {
      try {
        const data = JSON.parse(e.data);
        setLiveCounters((c) => ({ ...c, tickets: c.tickets + 1 }));
        if (user.role === 'HELPDESK' || user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
          addToast('warning', `New Ticket Raised (${data.priority})`, `${data.id}: ${data.subject}`);
        }
      } catch (err) {}
    });

    eventSource.addEventListener('TICKET_ESCALATED', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
          addToast('error', `Ticket Escalated: ${data.id}`, `Escalated to: ${data.escalateTo} · ${data.reason}`);
        }
      } catch (err) {}
    });

    };

    connect();

    return () => {
      closed = true;
      clearTimeout(retryTimer);
      eventSource?.close();
    };
  }, [user]);

  return (
    <NotificationContext.Provider value={{ toasts, addToast, removeToast, liveCounters }}>
      {children}
      {/* Toast Overlay */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-xl shadow-lg border text-sm transition-all transform translate-y-0 ${
              toast.type === 'success'
                ? 'bg-ncsc-mint-soft border-transparent text-emerald-900'
                : toast.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : toast.type === 'warning'
                ? 'bg-ncsc-sun-soft border-transparent text-amber-900'
                : 'bg-ncsc-surface border-black/[0.07] text-ncsc-navy'
            }`}
          >
            <div className="flex justify-between items-start gap-2">
              <span className="font-semibold">{toast.title}</span>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-700 text-xs font-semibold"
              >
                ✕
              </button>
            </div>
            <p className="mt-1 text-xs opacity-90 leading-relaxed">{toast.message}</p>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
