"use client";

import { useEffect, useMemo, useState } from "react";

interface FuelEntry {
  id: string;
  date: string;
  odometer: number;
  litersAdded: number;
  cost: number | null;
  consumptionLper100km: number | null;
  fuelType: { name: string };
}

interface WeeklyAggregate {
  weekStart: string;
  weekEnd: string;
  weekNumber: number;
  entries: number;
  totalLiters: number;
  totalCost: number;
  avgConsumption: number | null;
  distanceKm: number | null;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function CalendarPage() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1); // 1-based
  const [allEntries, setAllEntries] = useState<FuelEntry[]>([]);
  const [weeklyData, setWeeklyData] = useState<WeeklyAggregate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState<string | null>(null); // ISO date

  useEffect(() => {
    setLoading(true);
    setSelectedDay(null);

    // Fetch entries for the visible month range
    const rangeStart = getMonday(new Date(year, month - 1, 1));
    const lastDay = new Date(year, month, 0);
    const rangeEnd = new Date(lastDay);
    rangeEnd.setDate(rangeEnd.getDate() + (7 - rangeEnd.getDay() || 7));

    Promise.all([
      fetch(`/api/entries`).then((r) => r.json()),
      fetch(`/api/weekly-consumption?year=${year}&month=${month}`).then((r) => r.json()),
    ])
      .then(([entries, weekly]) => {
        setAllEntries(Array.isArray(entries) ? entries : []);
        setWeeklyData(weekly?.weeks || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [year, month]);

  function getMonday(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  }

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const monday = getMonday(firstDay);

    const days: (Date | null)[] = [];
    const cur = new Date(monday);

    // 6 weeks max to cover any month
    for (let i = 0; i < 42; i++) {
      if (cur.getMonth() === month - 1 && cur.getFullYear() === year) {
        days.push(new Date(cur));
      } else {
        days.push(null);
      }
      cur.setDate(cur.getDate() + 1);
    }
    return days;
  }, [year, month]);

  const entryDates = useMemo(() => {
    const set = new Set<string>();
    for (const e of allEntries) {
      set.add(e.date.slice(0, 10));
    }
    return set;
  }, [allEntries]);

  const dayEntries = useMemo(() => {
    if (!selectedDay) return [];
    return allEntries.filter((e) => e.date.slice(0, 10) === selectedDay);
  }, [selectedDay, allEntries]);

  const prevMonth = () => {
    if (month === 1) {
      setYear(year - 1);
      setMonth(12);
    } else {
      setMonth(month - 1);
    }
  };

  const nextMonth = () => {
    if (month === 12) {
      setYear(year + 1);
      setMonth(1);
    } else {
      setMonth(month + 1);
    }
  };

  const isToday = (d: Date) => {
    return (
      d.getFullYear() === today.getFullYear() &&
      d.getMonth() === today.getMonth() &&
      d.getDate() === today.getDate()
    );
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Fuel Consumption Calendar
      </h1>

      {/* Month Navigation */}
      <div className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-xl shadow p-4">
        <button
          onClick={prevMonth}
          className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          aria-label="Previous month"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          {MONTHS[month - 1]} {year}
        </h2>
        <button
          onClick={nextMonth}
          className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          aria-label="Next month"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">
          {DAYS.map((day) => (
            <div
              key={day}
              className="py-2 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7">
          {calendarDays.map((day, i) => {
            if (!day) {
              return (
                <div
                  key={`empty-${i}`}
                  className="aspect-square border-b border-r border-gray-100 dark:border-gray-700/50 bg-gray-50 dark:bg-gray-800/50"
                />
              );
            }

            const dateStr = day.toISOString().slice(0, 10);
            const hasEntry = entryDates.has(dateStr);
            const isSelected = selectedDay === dateStr;
            const todayClass = isToday(day)
              ? "ring-2 ring-blue-500 ring-inset"
              : "";

            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDay(isSelected ? null : dateStr)}
                className={`aspect-square border-b border-r border-gray-100 dark:border-gray-700/50 p-1 flex flex-col items-center justify-start hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors ${todayClass} ${isSelected ? "bg-blue-100 dark:bg-blue-900/40" : ""}`}
              >
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {day.getDate()}
                </span>
                {hasEntry && (
                  <span className="mt-1 w-2 h-2 rounded-full bg-blue-600" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Entries */}
      {selectedDay && dayEntries.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Entries for {new Date(selectedDay + "T00:00:00").toLocaleDateString(undefined, {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Fuel Type</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Odometer</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Liters</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cost</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">L/100km</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {dayEntries.map((e) => (
                  <tr key={e.id}>
                    <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">{e.fuelType.name}</td>
                    <td className="px-4 py-2 text-sm text-right text-gray-600 dark:text-gray-400">{e.odometer.toLocaleString()} km</td>
                    <td className="px-4 py-2 text-sm text-right text-gray-600 dark:text-gray-400">{e.litersAdded} L</td>
                    <td className="px-4 py-2 text-sm text-right text-gray-600 dark:text-gray-400">{e.cost != null ? `$${e.cost.toFixed(2)}` : "—"}</td>
                    <td className="px-4 py-2 text-sm text-right text-gray-600 dark:text-gray-400">{e.consumptionLper100km ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Weekly Summary */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Weekly Consumption Summary
        </h3>

        {loading ? (
          <p className="text-gray-500 text-center py-4">Loading...</p>
        ) : weeklyData.length === 0 ? (
          <p className="text-gray-500 text-center py-4">
            No fuel entries for this month.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Week</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Range</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Entries</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Distance</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Liters</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cost</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Avg L/100km</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {weeklyData.map((w) => (
                  <tr key={w.weekStart} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      W{w.weekNumber}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                      {new Date(w.weekStart + "T00:00:00").toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      –{" "}
                      {new Date(w.weekEnd + "T00:00:00").toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-600 dark:text-gray-400">
                      {w.entries}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-600 dark:text-gray-400">
                      {w.distanceKm != null ? `${w.distanceKm} km` : "—"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-600 dark:text-gray-400">
                      {w.totalLiters} L
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-600 dark:text-gray-400">
                      {w.totalCost > 0 ? `$${w.totalCost.toFixed(2)}` : "—"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right font-medium">
                      {w.avgConsumption != null ? (
                        <span className={w.avgConsumption > 10 ? "text-red-600" : "text-green-600"}>
                          {w.avgConsumption}
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
