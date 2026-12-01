"use client";

import { useEffect, useState } from "react";

interface WeekSummary {
  key: string;
  weekNumber: number;
  year: number;
  totalLiters: number;
  totalCost: number;
  averageConsumption: number | null;
  entryCount: number;
  days: string[];
}

interface CalendarData {
  weeks: WeekSummary[];
  year: number;
  month: number;
}

export default function CalendarPage() {
  const [data, setData] = useState<CalendarData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`/api/calendar/weekly-consumption?year=${year}&month=${month}`)
      .then((r) => r.json())
      .then(setData)
      .catch((err) => {
        console.error("Failed to load calendar data:", err);
        setError("Failed to load calendar data. Please try again.");
      })
      .finally(() => setLoading(false));
  }, [year, month]);

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 2, 1));
  };
  const nextMonth = () => {
    setCurrentDate(new Date(year, month, 1));
  };

  const monthName = currentDate.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  // Build calendar grid
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const startDayOfWeek = firstDay.getDay(); // Sunday = 0
  const daysInMonth = lastDay.getDate();

  const calendarDays: (number | null)[] = [];
  for (let i = 0; i < startDayOfWeek; i++) {
    calendarDays.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    calendarDays.push(d);
  }
  while (calendarDays.length % 7 !== 0) {
    calendarDays.push(null);
  }

  // Map date string to day number for highlighting
  const entryDays = new Set<string>();
  if (data) {
    for (const week of data.weeks) {
      for (const day of week.days) {
        const [dy, dm, dd] = day.split("-").map(Number);
        if (dm === month && dy === year) {
          entryDays.add(String(dd));
        }
      }
    }
  }

  // Build week rows with consumption data
  const weekRows: { days: (number | null)[]; weekData: WeekSummary | null }[] = [];
  for (let i = 0; i < calendarDays.length; i += 7) {
    const days = calendarDays.slice(i, i + 7);

    // Find matching week summary: look for a week containing any of these days
    let weekData: WeekSummary | null = null;
    if (data) {
      for (const week of data.weeks) {
        for (const day of week.days) {
          const [wy, wm, wd] = day.split("-").map(Number);
          if (wy === year && wm === month && days.includes(wd)) {
            weekData = week;
            break;
          }
        }
        if (weekData) break;
      }
    }

    weekRows.push({ days, weekData });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Weekly Fuel Consumption
        </h1>
        <div className="flex items-center gap-3">
          <button
            onClick={prevMonth}
            className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white px-3 py-2 rounded-lg text-sm font-medium"
          >
            ← Previous
          </button>
          <span className="text-lg font-semibold text-gray-900 dark:text-white min-w-[180px] text-center">
            {monthName}
          </span>
          <button
            onClick={nextMonth}
            className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white px-3 py-2 rounded-lg text-sm font-medium"
          >
            Next →
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <p className="text-gray-500">Loading calendar...</p>
        </div>
      ) : error ? (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-center">
          {error}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Calendar grid */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden">
            {/* Day headers */}
            <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div
                  key={day}
                  className="px-2 py-2 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Week rows */}
            {weekRows.map((week, wi) => (
              <div key={wi} className="border-b border-gray-100 dark:border-gray-750 last:border-b-0">
                <div className="grid grid-cols-7">
                  {week.days.map((day, di) => (
                    <div
                      key={di}
                      className={`min-h-[60px] p-2 border-r border-gray-100 dark:border-gray-750 last:border-r-0 ${
                        day === null ? "bg-gray-50 dark:bg-gray-850 text-gray-300 dark:text-gray-600" : ""
                      }`}
                    >
                      {day !== null && (
                        <>
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-sm ${
                              entryDays.has(String(day))
                                ? "bg-blue-600 text-white font-bold"
                                : "text-gray-700 dark:text-gray-300"
                            }`}
                          >
                            {day}
                          </span>
                          {entryDays.has(String(day)) && (
                            <div className="mt-1">
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mx-auto" />
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  ))}
                </div>

                {/* Week summary bar */}
                {week.weekData && week.weekData.entryCount > 0 && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 px-4 py-2 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm border-t border-blue-100 dark:border-blue-800/40">
                    <span className="font-semibold text-blue-800 dark:text-blue-300">
                      Week {week.weekData.weekNumber}
                    </span>
                    <span className="text-gray-600 dark:text-gray-400">
                      {week.weekData.entryCount}{" "}
                      {week.weekData.entryCount === 1 ? "entry" : "entries"}
                    </span>
                    <span className="text-gray-600 dark:text-gray-400">
                      <span className="font-medium text-gray-800 dark:text-gray-200">
                        {week.weekData.totalLiters} L
                      </span>{" "}
                      total
                    </span>
                    {week.weekData.totalCost > 0 && (
                      <span className="text-gray-600 dark:text-gray-400">
                        <span className="font-medium text-gray-800 dark:text-gray-200">
                          ${week.weekData.totalCost.toFixed(2)}
                        </span>{" "}
                        cost
                      </span>
                    )}
                    {week.weekData.averageConsumption !== null && (
                      <span className="text-gray-600 dark:text-gray-400">
                        <span className="font-medium text-gray-800 dark:text-gray-200">
                          {week.weekData.averageConsumption} L/100km
                        </span>{" "}
                        avg
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Weekly breakdown card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Weekly Breakdown — {monthName}
            </h2>

            {(!data || data.weeks.length === 0) ? (
              <p className="text-gray-500 text-center py-6">
                No fuel entries this month. Start logging to see weekly stats.
              </p>
            ) : (
              <div className="space-y-3">
                {data.weeks
                  .filter((w) => {
                    // Only show weeks with entries that fall in this month
                    return w.days.some((day) => {
                      const [wy, wm] = day.split("-").map(Number);
                      return wy === year && wm === month;
                    });
                  })
                  .map((week) => (
                    <div
                      key={week.key}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 rounded-lg bg-gray-50 dark:bg-gray-700/50"
                    >
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          Week {week.weekNumber}, {week.year}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {week.entryCount} {week.entryCount === 1 ? "entry" : "entries"}{" "}
                          on {week.days.length} {week.days.length === 1 ? "day" : "days"}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                        <span className="text-gray-700 dark:text-gray-300">
                          <span className="font-medium">{week.totalLiters} L</span> total
                        </span>
                        {week.totalCost > 0 && (
                          <span className="text-gray-700 dark:text-gray-300">
                            <span className="font-medium">${week.totalCost.toFixed(2)}</span> cost
                          </span>
                        )}
                        {week.averageConsumption !== null && (
                          <span className="text-gray-700 dark:text-gray-300">
                            <span className="font-medium">
                              {week.averageConsumption} L/100km
                            </span>{" "}
                            avg
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}