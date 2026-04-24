import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

const NotificationContext = createContext(null);
const TOAST_DURATION = 4000;

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const removeNotification = useCallback((id) => {
    setNotifications((current) => current.filter((item) => item.id !== id));
  }, []);

  const pushNotification = useCallback((type, message) => {
    const id = crypto.randomUUID();
    setNotifications((current) => [...current, { id, type, message }]);
    window.setTimeout(() => removeNotification(id), TOAST_DURATION);
  }, [removeNotification]);

  const value = useMemo(() => ({
    success: (message) => pushNotification('success', message),
    error: (message) => pushNotification('error', message),
    warning: (message) => pushNotification('warning', message),
    info: (message) => pushNotification('info', message)
  }), [pushNotification]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <div className="toast-stack">
        {notifications.map((item) => (
          <div key={item.id} className={`toast toast-${item.type}`}>
            <span>{item.message}</span>
            <button type="button" className="toast-close" onClick={() => removeNotification(item.id)}>
              Close
            </button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};
