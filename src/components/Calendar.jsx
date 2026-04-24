// Calendar.jsx - Calendar component to display hearings, tasks, and billing dates
import React, { useState, useEffect } from 'react';
import { casesAPI } from '../api/casesAPI';
import { tasksAPI } from '../api/tasksAPI';
import { billingAPI } from '../api/billingAPI';

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const [cases, tasks, billings] = await Promise.all([
        casesAPI.getAll(),
        tasksAPI.getAll(),
        billingAPI.getAll()
      ]);

      const allEvents = [];

      // Add hearing events from cases
      if (cases) {
        cases.forEach(caseItem => {
          if (caseItem.hearing_date) {
            allEvents.push({
              id: `case-${caseItem.id}`,
              title: `Hearing: ${caseItem.title}`,
              date: caseItem.hearing_date,
              type: 'hearing',
              color: '#3B82F6',
              details: caseItem
            });
          }
        });
      }

      // Add task due date events
      if (tasks) {
        tasks.forEach(task => {
          if (task.due_date) {
            allEvents.push({
              id: `task-${task.id}`,
              title: `Task: ${task.task_name}`,
              date: task.due_date,
              type: 'task',
              color: task.status === 'completed' ? '#10B981' : task.status === 'in_progress' ? '#F59E0B' : '#EF4444',
              details: task
            });
          }
        });
      }

      // Add billing events
      if (billings) {
        billings.forEach(billing => {
          if (billing.date) {
            allEvents.push({
              id: `billing-${billing.id}`,
              title: `Billing: ${billing.description || `KSh ${billing.amount?.toLocaleString('en-KE')}`}`,
              date: billing.date,
              type: 'billing',
              color: billing.status === 'paid' ? '#10B981' : billing.status === 'pending' ? '#F59E0B' : '#EF4444',
              details: billing
            });
          }
        });
      }

      setEvents(allEvents);
    } catch (error) {
      console.error('Error loading events:', error);
    }
    setLoading(false);
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const getEventsForDate = (date) => {
    if (!date) return [];
    const dateString = date.toISOString().split('T')[0];
    return events.filter(event => event.date === dateString);
  };

  const navigateMonth = (direction) => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() + direction);
      return newDate;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  if (loading) {
    return <div className="calendar-loading">Loading calendar...</div>;
  }

  const days = getDaysInMonth(currentDate);

  return (
    <div className="calendar-container" style={{
      fontFamily: 'Arial, sans-serif',
      maxWidth: '100%',
      margin: '0 auto'
    }}>
      <div className="calendar-header" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
        padding: '10px 0'
      }}>
        <button onClick={() => navigateMonth(-1)} className="nav-btn" style={{
          background: '#f3f4f6',
          border: '1px solid #d1d5db',
          borderRadius: '6px',
          padding: '8px 12px',
          cursor: 'pointer',
          fontSize: '16px'
        }}>‹</button>
        <h2 style={{
          margin: '0',
          fontSize: '24px',
          fontWeight: 'bold',
          color: '#1f2937'
        }}>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h2>
        <button onClick={() => navigateMonth(1)} className="nav-btn" style={{
          background: '#f3f4f6',
          border: '1px solid #d1d5db',
          borderRadius: '6px',
          padding: '8px 12px',
          cursor: 'pointer',
          fontSize: '16px'
        }}>›</button>
        <button onClick={goToToday} className="today-btn" style={{
          background: '#3b82f6',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          padding: '8px 16px',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: '500'
        }}>Today</button>
      </div>

      <div className="calendar-legend" style={{
        display: 'flex',
        gap: '20px',
        marginBottom: '20px',
        flexWrap: 'wrap'
      }}>
        <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="legend-color" style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            backgroundColor: '#3B82F6',
            display: 'inline-block'
          }}></span>
          <span style={{ fontSize: '14px', color: '#6b7280' }}>Hearings</span>
        </div>
        <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="legend-color" style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            backgroundColor: '#EF4444',
            display: 'inline-block'
          }}></span>
          <span style={{ fontSize: '14px', color: '#6b7280' }}>Tasks</span>
        </div>
        <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="legend-color" style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            backgroundColor: '#10B981',
            display: 'inline-block'
          }}></span>
          <span style={{ fontSize: '14px', color: '#6b7280' }}>Billing</span>
        </div>
      </div>

      <div className="calendar-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: '1px',
        backgroundColor: '#e5e7eb',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        overflow: 'hidden'
      }}>
        {dayNames.map(dayName => (
          <div key={dayName} className="calendar-day-header" style={{
            backgroundColor: '#f9fafb',
            padding: '12px 8px',
            textAlign: 'center',
            fontWeight: '600',
            fontSize: '14px',
            color: '#374151'
          }}>
            {dayName}
          </div>
        ))}

        {days.map((date, index) => {
          const dayEvents = getEventsForDate(date);
          const isToday = date && date.toDateString() === new Date().toDateString();

          return (
            <div
              key={index}
              className={`calendar-day ${date ? 'has-date' : 'empty'} ${isToday ? 'today' : ''}`}
              style={{
                backgroundColor: 'white',
                minHeight: '120px',
                padding: '8px',
                position: 'relative'
              }}
            >
              {date && (
                <>
                  <div className="day-number" style={{
                    fontSize: '14px',
                    fontWeight: isToday ? 'bold' : 'normal',
                    color: isToday ? '#3b82f6' : '#374151',
                    marginBottom: '4px'
                  }}>{date.getDate()}</div>
                  <div className="day-events" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {dayEvents.slice(0, 3).map(event => (
                      <div
                        key={event.id}
                        className="event-item"
                        style={{
                          backgroundColor: event.color,
                          color: 'white',
                          padding: '2px 4px',
                          borderRadius: '3px',
                          fontSize: '11px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          cursor: 'pointer'
                        }}
                        title={`${event.title} (${event.type})`}
                      >
                        {event.title.length > 15 ? event.title.substring(0, 15) + '...' : event.title}
                      </div>
                    ))}
                    {dayEvents.length > 3 && (
                      <div className="event-more" style={{
                        fontSize: '10px',
                        color: '#6b7280',
                        textAlign: 'center',
                        marginTop: '2px'
                      }}>+{dayEvents.length - 3} more</div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Calendar;