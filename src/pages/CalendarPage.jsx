import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';

const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const initialEvents = [
  { id: 'event-1', title: 'Team Sync', date: '2025-11-06', color: 'purple' },
  { id: 'event-2', title: 'UI Design Review', date: '2025-11-12', color: 'blue' },
  { id: 'event-3', title: 'Sprint Planning', date: '2025-11-18', color: 'green' },
  { id: 'event-4', title: 'Team Sync', date: '2025-11-20', color: 'purple' },
  { id: 'event-5', title: 'Final Report', date: '2025-11-27', color: 'orange' },
];

const eventColors = {
  purple: 'bg-[#F0EEFF] text-[#5B4FE9]',
  blue: 'bg-[#EAF3FF] text-[#3674CB]',
  green: 'bg-[#E8F7EF] text-[#16835A]',
  orange: 'bg-[#FFF2E8] text-[#C45A2A]',
};

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function CalendarPage() {
  const [visibleMonth, setVisibleMonth] = useState(new Date(2025, 10, 1));
  const [events, setEvents] = useState(initialEvents);
  const [selectedDate, setSelectedDate] = useState(null);
  const [eventTitle, setEventTitle] = useState('');
  const [eventType, setEventType] = useState('purple');

  const monthCells = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPreviousMonth = new Date(year, month, 0).getDate();
    const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

    return Array.from({ length: totalCells }, (_, index) => {
      const dayNumber = index - firstWeekday + 1;
      if (dayNumber < 1) {
        const day = daysInPreviousMonth + dayNumber;
        const date = new Date(year, month - 1, day);
        return { date, day, outsideMonth: true };
      }
      if (dayNumber > daysInMonth) {
        const day = dayNumber - daysInMonth;
        const date = new Date(year, month + 1, day);
        return { date, day, outsideMonth: true };
      }
      return {
        date: new Date(year, month, dayNumber),
        day: dayNumber,
        outsideMonth: false,
      };
    });
  }, [visibleMonth]);

  const changeMonth = (amount) => {
    setVisibleMonth(
      (current) => new Date(current.getFullYear(), current.getMonth() + amount, 1)
    );
  };

  const openAddEvent = (date = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1)) => {
    setSelectedDate(dateKey(date));
    setEventTitle('');
  };

  const addEvent = (event) => {
    event.preventDefault();
    if (!eventTitle.trim() || !selectedDate) return;
    setEvents((current) => [
      ...current,
      {
        id: `event-${Date.now()}`,
        title: eventTitle.trim(),
        date: selectedDate,
        color: eventType,
      },
    ]);
    setSelectedDate(null);
    setEventTitle('');
  };

  return (
    <AppShell pageTitle="Calendar">
      <div className="space-y-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#1E202C]">
            Calendar
          </h1>
          <p className="text-sm text-[#6E7180]">
            Keep track of your team events and upcoming deadlines.
          </p>
        </div>

        <section className="overflow-hidden rounded-2xl border border-[#E6E8F0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex flex-col gap-3 border-b border-[#F0F1F6] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-center justify-between gap-3 sm:justify-start">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E8F0] px-3 py-2 text-xs font-semibold text-[#55586A] hover:bg-[#F8F8FC]"
              >
                <CalendarDays className="h-3.5 w-3.5 text-[#5B4FE9]" />
                Month
                <ChevronDown className="h-3.5 w-3.5 text-[#85889A]" />
              </button>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  aria-label="Previous month"
                  className="rounded-lg p-2 text-[#777A8A] hover:bg-[#F5F6FA] hover:text-[#5B4FE9]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleMonth(new Date(2025, 10, 1))}
                  className="min-w-32 rounded-lg px-2 py-1.5 text-center text-sm font-bold text-[#272938] hover:bg-[#F8F8FC]"
                >
                  {visibleMonth.toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric',
                  })}
                </button>
                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                  className="rounded-lg p-2 text-[#777A8A] hover:bg-[#F5F6FA] hover:text-[#5B4FE9]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openAddEvent()}
              className="inline-flex items-center justify-center gap-1.5 self-start rounded-lg bg-[#5B4FE9] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#4A3ED6] sm:self-auto"
            >
              <Plus className="h-4 w-4" />
              Add Event
            </button>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[620px]">
              <div className="grid grid-cols-7 border-b border-[#F0F1F6] bg-[#FCFCFE]">
                {weekDays.map((day) => (
                  <div
                    key={day}
                    className="px-2 py-3 text-center text-[10px] font-bold uppercase tracking-wide text-[#85889A] sm:px-3"
                  >
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {monthCells.map(({ date, day, outsideMonth }, index) => {
                  const key = dateKey(date);
                  const dayEvents = events.filter((item) => item.date === key);
                  const isToday = key === dateKey(new Date());
                  return (
                    <div
                      key={`${key}-${index}`}
                      className={`group relative min-h-[92px] border-b border-r border-[#F0F1F6] p-1.5 last:border-r-0 sm:min-h-[108px] sm:p-2 ${
                        outsideMonth ? 'bg-[#FCFCFE]' : 'bg-white'
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold ${
                            outsideMonth
                              ? 'text-[#B9BBC6]'
                              : isToday
                                ? 'bg-[#5B4FE9] text-white'
                                : 'text-[#5E6070]'
                          }`}
                        >
                          {day}
                        </span>
                        <button
                          type="button"
                          onClick={() => openAddEvent(date)}
                          aria-label={`Add event on ${date.toLocaleDateString()}`}
                          className="rounded p-1 text-[#B4B6C2] opacity-0 transition hover:bg-[#F0EEFF] hover:text-[#5B4FE9] group-hover:opacity-100 focus:opacity-100"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="space-y-1">
                        {dayEvents.slice(0, 2).map((item) => (
                          <div
                            key={item.id}
                            title={item.title}
                            className={`truncate rounded px-1.5 py-1 text-[8px] font-semibold sm:text-[9px] ${eventColors[item.color] || eventColors.purple}`}
                          >
                            {item.title}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <span className="px-1 text-[8px] font-semibold text-[#85889A]">
                            +{dayEvents.length - 2} more
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>

      {selectedDate && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#161625]/35 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedDate(null);
          }}
        >
          <form
            onSubmit={addEvent}
            className="w-full max-w-sm rounded-2xl border border-[#E6E8F0] bg-white p-5 shadow-xl"
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="text-base font-bold text-[#1E202C]">Add calendar event</h2>
                <p className="mt-1 text-xs text-[#85889A]">
                  {new Date(`${selectedDate}T12:00:00`).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                aria-label="Close dialog"
                className="rounded-lg p-1.5 text-[#85889A] hover:bg-[#F5F6FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <label className="mb-3 block text-xs font-semibold text-[#55586A]">
              Event name
              <input
                autoFocus
                value={eventTitle}
                onChange={(event) => setEventTitle(event.target.value)}
                placeholder="e.g. Team sync"
                required
                className="mt-1.5 w-full rounded-lg border border-[#E6E8F0] px-3 py-2.5 text-sm font-normal text-[#1E202C] outline-none placeholder:text-[#A0A2AF] focus:border-[#5B4FE9]"
              />
            </label>
            <label className="mb-5 block text-xs font-semibold text-[#55586A]">
              Event color
              <select
                value={eventType}
                onChange={(event) => setEventType(event.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E6E8F0] bg-white px-3 py-2.5 text-sm font-normal text-[#1E202C] outline-none focus:border-[#5B4FE9]"
              >
                <option value="purple">Productivity</option>
                <option value="blue">Meeting</option>
                <option value="green">Personal</option>
                <option value="orange">Deadline</option>
              </select>
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="rounded-lg border border-[#E6E8F0] px-3.5 py-2 text-xs font-semibold text-[#6E7180] hover:bg-[#F8F8FC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#5B4FE9] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#4A3ED6]"
              >
                Save event
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
