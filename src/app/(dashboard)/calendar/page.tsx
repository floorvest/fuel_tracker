"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";

interface DailyAggregate {
  date: string;
  entries: number;
  liters: number;
  cost: number;
}

interface WeeklyCompilation {
  week: number;
  year: number;
  weekStart: string;
  weekEnd: string;
  totalEntries: number;
  totalLiters: number;
  totalCost: number;
  averageConsumption: number | null;
  days: DailyAggregate[];
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getWeeksInMonth(year: number, month: number): Date[][] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  // ISO weekday: Monday = 1, Sunday = 7
  let startDay = firstDay.getDay();
  startDay = startDay === 0 ? 7 : startDay; // Convert Sunday from 0 to 7

  const weeks: Date[][] = [];
  let currentWeek: Date[] = [];

  // Previous month for tail days: adjust year when month is 0 (January)
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevMonthYear = month === 0 ? year - 1 : year;

  // Fill days before month start
  const prevLastDay = new Date(year, month, 0);
  for (let i = startDay - 1; i > 0; i--) {
    const d = new Date(prevMonthYear, prevMonth, prevLastDay.getDate() - i + 1);
    currentWeek.push(d);
  }

  // Fill days of the month
  for (let day = 1; day <= lastDay.getDate(); day++) {
    currentWeek.push(new Date(year, month, day));
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  // Fill days after month end
  if (currentWeek.length > 0) {
    const remaining = 7 - currentWeek.length;
    // Next month: adjust year when month is 11 (December)
    const nextMonth = month === 11 ? 0 : month + 1;
    const nextMonthYear = month === 11 ? year + 1 : year;
    for (let i = 1; i <= remaining; i++) {
      currentWeek.push(new Date(nextMonthYear, nextMonth, i));
    }
    weeks.push(currentWeek);
  }

  return weeks;
}

/**
 * ISO 8601 week number of a date.
 * Uses the standard algorithm: Thursday of the week determines the year,
 * and January 4th is always in week 1.
 */
function getISOWeek(date: Date): { week: number; year: number } {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);

  // Get day of week where Monday = 0, Sunday = 6
  const dayOfWeek = (d.getDay() + 6) % 7;

  // Set to Thursday of the same ISO week
  d.setDate(d.getDate() + 3 - dayOfWeek);

  // Thursday's year is the ISO year
  const isoYear = d.getFullYear();

  // January 4th is always in ISO week 1
  const jan4 = new Date(isoYear, 0, 4);
  const jan4Day = (jan4.getDay() + 6) % 7;

  // Monday of ISO week 1
  const week1Monday = new Date(isoYear, 0, 4 - jan4Day);

  // Days between the Thursday and week 1 Monday
  const diffDays = (d.getTime() - week1Monday.getTime()) / 86400000;

  const week = Math.floor(diffDays / 7) + 1;

  return { week, year: isoYear };
}

/**
 * Validate that year and month are within reasonable bounds.
 * Returns sanitized values or null if invalid.
 */
function sanitizeYearMonth(
  year: unknown,
  month: unknown,
): { year: number; month: number } | null {
  const y = Number(year);
  const m = Number(month);

  if (!Number.isFinite(y) || !Number.isFinite(m)) return null;
  if (y < 2000 || y > 2100) return null;
  if (m < 0 || m > 11) return null;

  return { year: y, month: m };
}

export default function CalendarPage() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [compilations, setCompilations] = useState<WeeklyCompilation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedWeek, setExpandedWeek] = useState<string | null>(null);

  useEffect(() => {
    const params = sanitizeYearMonth(year, month);
    if (!params) {
      setError("Invalid date parameters.");
      setCompilations([]);
      setLoading(false);
      return;
    }

    setError(null);
    setLoading(true);
    fetch(`/api/entries/weekly?year=${params.year}&month=${params.month}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Server responded with ${res.status}`);
        }
        return res.json();
      })
      .then((data) => setCompilations(Array.isArray(data) ? data : []))
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load weekly data.");
        setCompilations([]);
      })
      .finally(() => setLoading(false));
  }, [year, month]);

  const weeks = useMemo(() => getWeeksInMonth(year, month), [year, month]);

  const dayDataMap = useMemo(() => {
    const map = new Map<string, DailyAggregate>();
    for (const comp of compilations) {
      for (const day of comp.days) {
        map.set(day.date, day);
      }
    }
    return map;
  }, [compilations]);

  function prevMonth() {
    setExpandedWeek(null);
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  }

  function nextMonth() {
    setExpandedWeek(null);
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  }

  function goToToday() {
    setExpandedWeek(null);
    setYear(today.getFullYear());
    setMonth(today.getMonth());
  }

  function formatDate(d: Date): string {
    return d.toISOString().slice(0, 10);
  }

  function isToday(d: Date): boolean {
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  }

  function isCurrentMonth(d: Date): boolean {
    return d.getMonth() === month;
  }

  function getWeekKey(d: Date): string {
    const { week, year: wy } = getISOWeek(d);
    return `${wy}-W${String(week).padStart(2, "0")}`;
  }

  function getWeekCompilation(weekKey: string): WeeklyCompilation | undefined {
    return compilations.find((c) => {
      const cKey = `${c.year}-W${String(c.week).padStart(2, "0")}`;
      return cKey === weekKey;
    });
  }

  // Get all weekly compilations for this month (unique weeks)
  const monthlyWeekComps = useMemo(() => {
    const seen = new Set<string>();
    const result: WeeklyCompilation[] = [];
    for (const comp of compilations) {
      const key = `${comp.year}-W${String(comp.week).padStart(2, "0")}`;
      if (!seen.has(key)) {
        seen.add(key);
        result.push(comp);
      }
    }
    return result;
  }, [compilations]);

  // Month totals
  const monthTotals = useMemo(() => {
    let entries = 0;
    let liters = 0;
    let cost = 0;
    for (const comp of monthlyWeekComps) {
      entries += comp.totalEntries;
      liters += comp.totalLiters;
      cost += comp.totalCost;
    }
    return { entries, liters: Math.round(liters * 100) / 100, cost: Math.round(cost * 100) / 100 };
  }, [monthlyWeekComps]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Weekly Fuel Compilation
        </h1>
        <Link
          href="/entries/new"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg"
        >
          + New Entry
        </Link>
      </div>

      {/* Month Navigation */}
      <div className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-xl shadow p-4">
        <button
          onClick={prevMonth}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-300"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            {MONTHS[month]} {year}
          </h2>
          <button
            onClick={goToToday}
            className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium"
          >
            Today
          </button>
        </div>
        <button
          onClick={nextMonth}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-300"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Month Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">Entries</p>
          <p className="text-2xl font-bold text-blue-600">{monthTotals.entries}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Liters</p>
          <p className="text-2xl font-bold text-blue-600">{monthTotals.liters} L</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Cost</p>
          <p className="text-2xl font-bold text-blue-600">${monthTotals.cost.toFixed(2)}</p>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 text-red-700 dark:text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* Calendar Grid */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden">
        {loading ? (
          <p className="text-gray-500 py-12 text-center">Loading calendar...</p>
        ) : (
          <div>
            {/* Day headers */}
            <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">
              {DAYS_OF_WEEK.map((day) => (
                <div
                  key={day}
                  className="py-2 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Week rows */}
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {weeks.map((week, wi) => {
                const weekKey = getWeekKey(week[3] || week[0]); // Use Thursday to determine ISO week
                const weekComp = getWeekCompilation(weekKey);
                const isExpanded = expandedWeek === weekKey;

                return (
                  <div key={wi}>
                    {/* Day cells row */}
                    <div className="grid grid-cols-7">
                      {week.map((day, di) => {
                        const dateStr = formatDate(day);
                        const dayInfo = dayDataMap.get(dateStr);
                        const todayClass = isToday(day)
                          ? "ring-2 ring-blue-500 ring-inset"
                          : "";
                        const monthClass = isCurrentMonth(day)
                          ? "text-gray-900 dark:text-white"
                          : "text-gray-400 dark:text-gray-600";

                        return (
                          <div
                            key={di}
                            className={`min-h-[80px] p-1.5 border-r border-gray-100 dark:border-gray-700 last:border-r-0 ${todayClass}`}
                          >
                            <span className={`text-sm font-medium ${monthClass}`}>
                              {day.getDate()}
                            </span>
                            {dayInfo && (
                              <div className="mt-1 space-y-0.5">
                                <span className="block text-xs text-blue-600 dark:text-blue-400 font-medium">
                                  {dayInfo.liters} L
                                </span>
                                {dayInfo.cost > 0 && (
                                  <span className="block text-xs text-green-600 dark:text-green-400">
                                    ${dayInfo.cost.toFixed(2)}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Week summary bar */}
                    {weekComp && (
                      <button
                        onClick={() =>
                          setExpandedWeek(isExpanded ? null : weekKey)
                        }
                        className="w-full text-left bg-blue-50 dark:bg-blue-900/20 px-4 py-2 border-t border-blue-100 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                      >
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-blue-900 dark:text-blue-100">
                            Week {weekComp.week} — {new Date(weekComp.weekStart + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })} →{" "}
                            {new Date(weekComp.weekEnd + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                          </span>
                          <span className="text-blue-700 dark:text-blue-300">
                            {weekComp.totalEntries} entries · {weekComp.totalLiters} L
                            {weekComp.totalCost > 0 && ` · $${weekComp.totalCost.toFixed(2)}`}
                          </span>
                          <svg
                            className={`w-4 h-4 text-blue-600 dark:text-blue-400 transition-transform ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>

                        {/* Expanded weekly detail */}
                        {isExpanded && (
                          <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-3 pt-3 border-t border-blue-200 dark:border-blue-700">
                            <div>
                              <span className="text-xs text-blue-600 dark:text-blue-400">Entries</span>
                              <p className="font-semibold text-gray-900 dark:text-white">
                                {weekComp.totalEntries}
                              </p>
                            </div>
                            <div>
                              <span className="text-xs text-blue-600 dark:text-blue-400">Liters</span>
                              <p className="font-semibold text-gray-900 dark:text-white">
                                {weekComp.totalLiters} L
                              </p>
                            </div>
                            <div>
                              <span className="text-xs text-blue-600 dark:text-blue-400">Cost</span>
                              <p className="font-semibold text-gray-900 dark:text-white">
                                {weekComp.totalCost > 0 ? `$${weekComp.totalCost.toFixed(2)}` : "—"}
                              </p>
                            </div>
                            <div>
                              <span className="text-xs text-blue-600 dark:text-blue-400">Avg Cons.</span>
                              <p className="font-semibold text-gray-900 dark:text-white">
                                {weekComp.averageConsumption != null
                                  ? `${weekComp.averageConsumption} L/100km`
                                  : "—"}
                              </p>
                            </div>
                            <div>
                              <span className="text-xs text-blue-600 dark:text-blue-400">Days</span>
                              <p className="font-semibold text-gray-900 dark:text-white">
                                {weekComp.days.length}
                              </p>
                            </div>

                            {/* Daily breakdown */}
                            <div className="col-span-full">
                              <span className="text-xs text-blue-600 dark:text-blue-400">
                                Daily Breakdown
                              </span>
                              <div className="mt-1 flex flex-wrap gap-2">
                                {weekComp.days.map((day) => (
                                  <span
                                    key={day.date}
                                    className="inline-flex items-center gap-1 px-2 py-1 bg-white dark:bg-gray-700 rounded-md text-xs text-gray-700 dark:text-gray-300 shadow-sm"
                                  >
                                    {new Date(day.date + "T00:00:00").toLocaleDateString("en-US", {
                                      weekday: "short",
                                      day: "numeric",
                                    })}
                                    : {day.liters} L
                                    {day.cost > 0 && ` · $${day.cost.toFixed(2)}`}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* All Weekly Compilations List */}
      {!loading && monthlyWeekComps.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Weekly Summary — {MONTHS[month]} {year}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Week
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Period
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Entries
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Liters
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Cost
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Avg L/100km
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {monthlyWeekComps.map((comp) => (
                  <tr
                    key={`${comp.year}-${comp.week}`}
                    className="hover:bg-gray-50 dark:hover:bg-gray-750"
                  >
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      Week {comp.week}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                      {new Date(comp.weekStart + "T00:00:00").toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      →{" "}
                      {new Date(comp.weekEnd + "T00:00:00").toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-600 dark:text-gray-400">
                      {comp.totalEntries}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-600 dark:text-gray-400">
                      {comp.totalLiters} L
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-600 dark:text-gray-400">
                      {comp.totalCost > 0 ? `$${comp.totalCost.toFixed(2)}` : "—"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-600 dark:text-gray-400">
                      {comp.averageConsumption != null
                        ? `${comp.averageConsumption}`
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && compilations.length === 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-12 text-center">
          <p className="text-gray-500 mb-4">No fuel entries for this month.</p>
          <Link
            href="/entries/new"
            className="text-blue-600 hover:text-blue-500 font-medium"
          >
            Add your first entry
          </Link>
        </div>
      )}
    </div>
  );
}