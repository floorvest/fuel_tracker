"use client";

import { useEffect, useState, useCallback } from "react";

interface DaySummary {
  date: string;
  totalLiters: number;
  totalCost: number;
  entryCount: number;
}

interface WeekSummary {
  weekStart: string;
  weekEnd: string;
  totalLiters: number;
  totalCost: number;
  entryCount: number;
  days: DaySummary[];
}

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function CalendarPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1); // 1-based
  const [weeks, setWeeks] = useState<WeekSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCalendar = useCallback(() => {
    setLoading(true);
    fetch(`/api/calendar?year=${year}&month=${month}`)
      .then((r) => r.json())
      .then((data) => setWeeks(data.weeks || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [year, month]);

  useEffect(() => {
    fetchCalendar();
  }, [fetchCalendar]);

  const goToPrevMonth = () => {
    if (month === 1) {
      setYear((y) => y - 1);
      setMonth(12);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const goToNextMonth = () => {
    if (month === 12) {
      setYear((y) => y + 1);
      setMonth(1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const isCurrentMonth = (dateStr: string) => {
    const d = new Date(dateStr + "T00:00:00");
    return d.getMonth() + 1 === month && d.getFullYear() === year;
  };

  const isToday = (dateStr: string) => {
    const today = formatDate(now);
    return dateStr === today;
  };

  const monthTotalLiters = weeks.reduce((sum, w) => sum + w.totalLiters, 0);
  const monthTotalCost = weeks.reduce((sum, w) => sum + w.totalCost, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Fuel Calendar
        </h1>
        <div className="flex items-center gap-3">
          <button
            onClick={goToPrevMonth}
            className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200"
            aria-label="Previous month"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="text-lg font-semibold text-gray-900 dark:text-white min-w-[180px] text-center">
            {MONTH_NAMES[month - 1]} {year}
          </span>
          <button
            onClick={goToNextMonth}
            className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200"
            aria-label="Next month"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Month totals */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            Month Fuel
          </p>
          <p className="text-2xl font-bold text-blue-600">
            {monthTotalLiters.toFixed(2)} L
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            Month Cost
          </p>
          <p className="text-2xl font-bold text-blue-600">
            ${monthTotalCost.toFixed(2)}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            Avg Price/L
          </p>
          <p className="text-2xl font-bold text-blue-600">
            {monthTotalLiters > 0
              ? `$${(monthTotalCost / monthTotalLiters).toFixed(2)}`
              : "—"}
          </p>
        </div>
      </div>

      {/* Calendar Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <p className="text-gray-500">Loading calendar...</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden">
          {/* Day-of-week header */}
          <div className="grid grid-cols-8 border-b border-gray-200 dark:border-gray-700">
            {DAY_LABELS.map((label) => (
              <div
                key={label}
                className="px-2 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >
                {label}
              </div>
            ))}
            <div className="px-2 py-3 text-center text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider bg-blue-50 dark:bg-blue-900/20">
              Week Total
            </div>
          </div>

          {/* Weeks */}
          {weeks.map((week) => (
            <div
              key={week.weekStart}
              className="grid grid-cols-8 border-b border-gray-200 dark:border-gray-700 last:border-b-0"
            >
              {week.days.map((day) => {
                const inMonth = isCurrentMonth(day.date);
                const today = isToday(day.date);
                const dayNum = parseInt(day.date.split("-")[2], 10);

                return (
                  <div
                    key={day.date}
                    className={`min-h-[80px] p-2 border-r border-gray-100 dark:border-gray-700 last:border-r-0 ${
                      !inMonth ? "bg-gray-50 dark:bg-gray-800/50 opacity-50" : ""
                    } ${today ? "bg-blue-50 dark:bg-blue-900/10" : ""}`}
                  >
                    <p
                      className={`text-xs font-semibold mb-1 ${
                        today
                          ? "text-white bg-blue-600 w-6 h-6 rounded-full flex items-center justify-center"
                          : inMonth
                          ? "text-gray-700 dark:text-gray-200"
                          : "text-gray-400 dark:text-gray-500"
                      }`}
                    >
                      {dayNum}
                    </p>
                    {day.entryCount > 0 && (
                      <div className="space-y-0.5">
                        <p className="text-xs font-medium text-gray-800 dark:text-gray-200">
                          {day.totalLiters.toFixed(1)} L
                        </p>
                        {day.totalCost > 0 && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            ${day.totalCost.toFixed(2)}
                          </p>
                        )}
                        <p className="text-[10px] text-gray-400 dark:text-gray-500">
                          {day.entryCount} entry{day.entryCount > 1 ? "ies" : ""}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Weekly summary column */}
              <div className="p-2 bg-blue-50 dark:bg-blue-900/20 flex flex-col justify-center items-center min-h-[80px]">
                {week.entryCount > 0 ? (
                  <>
                    <p className="text-sm font-bold text-blue-700 dark:text-blue-300">
                      {week.totalLiters.toFixed(1)} L
                    </p>
                    {week.totalCost > 0 && (
                      <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                        ${week.totalCost.toFixed(2)}
                      </p>
                    )}
                    <p className="text-[10px] text-blue-500 dark:text-blue-400 mt-0.5">
                      {week.entryCount} refuel{week.entryCount > 1 ? "s" : ""}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-gray-400 dark:text-gray-500">—</p>
                )}
              </div>
            </div>
          ))}

          {weeks.length === 0 && (
            <div className="py-12 text-center text-gray-500">
              No fuel entries for this month.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
