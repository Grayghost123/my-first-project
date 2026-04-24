// CalendarPage.jsx - Calendar page to display hearings, tasks, and billing dates
import React from 'react';
import Card from '../ui/Card';
import Calendar from '../components/Calendar';

const CalendarPage = () => {
  return (
    <div className="calendar-page">
      <div className="page-header">
        <h1>📅 Calendar</h1>
      </div>

      <Card title="Schedule Overview">
        <Calendar />
      </Card>
    </div>
  );
};

export default CalendarPage;