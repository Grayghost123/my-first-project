import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import DashboardPage from './pages/DashboardPage';
import AdvocatesPage from './pages/AdvocatesPage';
import CasesPage from './pages/CasesPage';
import TasksPage from './pages/TasksPage';
import BillingPage from './pages/BillingPage';
import CalendarPage from './pages/CalendarPage';
import SettingsPage from './pages/SettingsPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route element={<ProtectedRoute />}>
        <Route
          path="*"
          element={(
            <AppLayout>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/advocates" element={<AdvocatesPage />} />
                <Route path="/cases" element={<CasesPage />} />
                <Route path="/tasks" element={<TasksPage />} />
                <Route path="/billing" element={<BillingPage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AppLayout>
          )}
        />
      </Route>
    </Routes>
  );
};

export default App;
