
import React, { createContext, useContext, useState, useEffect } from 'react';
import { SystemAlert } from '../types/domain';
import { useApp } from './AppContext';
import { APP_CONFIG } from '../config/appConfig';
import { formatDateKey } from '../utils/dateUtils';
import { AttendanceStatus } from '../types/domain';

interface NotificationContextType {
  alerts: SystemAlert[];
  dismissAlert: (id: string) => void;
}

const NotificationsContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { workers, attendance } = useApp();
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);

  useEffect(() => {
    // Generate Alerts based on Rules
    const newAlerts: SystemAlert[] = [];
    const today = formatDateKey(new Date());

    workers.filter(w => w.active).forEach(worker => {
       const records = attendance[worker.id] || {};
       let consecutive = 0;
       
       // Check consecutive absences
       for(let i=0; i<5; i++) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const k = formatDateKey(d);
          if (records[k]?.status === AttendanceStatus.ABSENT) consecutive++;
          else consecutive = 0;
       }

       if (consecutive >= APP_CONFIG.businessRules.maxConsecutiveAbsences) {
         newAlerts.push({
           id: `abs-${worker.id}-${today}`,
           type: 'danger',
           title: 'Ausentismo Crítico',
           message: `${worker.name} acumula ${consecutive} ausencias consecutivas.`,
           date: today
         });
       }
    });

    setAlerts(newAlerts);
  }, [workers, attendance]);

  const dismissAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  return (
    <NotificationsContext.Provider value={{ alerts, dismissAlert }}>
      {children}
    </NotificationsContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationsContext);
  if (!context) throw new Error('useNotifications must be used within NotificationsProvider');
  return context;
};
