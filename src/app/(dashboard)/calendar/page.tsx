"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState, useCallback } from "react";

interface WeekEntry {
  id: string;
  date: string;
  odometer: number;
  litersAdded: number;
  cost: number | null;
  consumptionLper100km: number | null;
  fuelType: { name: string };
}

interface WeeklyAggregate {
  weekNumber: number;
  year: number;
  startDate: string;
  endDate: string;
  totalLiters: number;
  totalCost: number;
  averageConsumption: number | null;
  entryCount: number;
  entries: WeekEntry[];
}

export default function CalendarPage() {
  const { data: session, status } = useSession();
  const [weeks, setWeeks] = useState<WeeklyAggregate[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedWeek, setExpandedWeek] = useState<string | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());

  const fetchWeeks = useCallback(async (year: number, month: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/entries/weekly?year=${year}&month=${month}`);
      const data = await res.json();
      setWeeks(data.weeks || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated") {
      fetchWeeks(currentDate.getFullYear(), currentDate.getMonth() + 1);
    }
  }, [status, currentDate, fetchWeeks]);

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    setExpandedWeek(null);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    setExpandedWeek(null);
  };

  const monthLabel = currentDate.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  const toggleWeek = (key: string) => {
    setExpandedWeek((prev) => (prev === key ? null : key));
  };

  if (status === "loading") {
    return (
      <div className="flex justify-center py-12">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Weekly Fuel Calendar
        </h1>
        <div className="flex items-center gap-3">
          <button
            onClick={prevMonth}
            className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 transition-colors"
            aria-label="Previous month"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="text-lg font-semibold text-gray-800 dark:text-white min-w-[180px] text-center">
            {monthLabel}
          </span>
          <button
            onClick={nextMonth}
            className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 transition-colors"
            aria-label="Next month"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <p className="text-gray-500">Loading calendar...</p>
        </div>
      ) : weeks.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-8 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-lg">
            No fuel entries for {monthLabel}.
          </p>
          <p className="text-gray-400 dark:text-gray-500 mt-1">
            Add fuel entries to see weekly consumption data here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Header row */}
          <div className="hidden sm:grid grid-cols-7 gap-2 px-4 py-2 text-sm font-medium text-gray-500 dark:text-gray-400">
            <div className="col-span-2">Week</div>
            <div className="text-center">Entries</div>
            <div className="text-center">Liters</div>
            <div className="text-center">Cost</div>
            <div className="text-center">Avg Consumption</div>
            <div />
          </div>

          {weeks.map((week) => {
            const key = `${week.year}-W${week.weekNumber}`;
            const isExpanded = expandedWeek === key;
            const startDate = new Date(week.startDate + "T00:00:00");
            const endDate = new Date(week.endDate + "T00:00:00");

            const dateFormatter = new Intl.DateTimeFormat("en-US", {
              month: "short",
              day: "numeric",
            });

            return (
              <div
                key={key}
                className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden"
              >
                <button
                  onClick={() => toggleWeek(key)}
                  className="w-full grid grid-cols-2 sm:grid-cols-7 gap-2 px-4 py-4 items-center hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors text-left"
                >
                  <div className="col-span-2">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      Week {week.weekNumber}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {dateFormatter.format(startDate)} – {dateFormatter.format(endDate)}
                    </p>
                  </div>
                  <div className="text-center">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-semibold text-sm">
                      {week.entryCount}
                    </span>
                  </div>
                  <div className="text-center font-medium text-gray-900 dark:text-white">
                    {week.totalLiters.toFixed(2)} L
                  </div>
                  <div className="text-center font-medium text-gray-900 dark:text-white">
                    {week.totalCost > 0 ? `$${week.totalCost.toFixed(2)}` : "—"}
                  </div>
                  <div className="text-center font-medium text-gray-900 dark:text-white">
                    {week.averageConsumption != null
                      ? `${week.averageConsumption} L/100km`
                      : "—"}
                  </div>
                  <div className="text-center">
                    <svg
                      className={`w-5 h-5 inline-block transition-transform text-gray-400 ${isExpanded ? "rotate-180" : ""}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-gray-200 dark:border-gray-700 px-4 py-3">
                    {week.entries.length === 0 ? (
                      <p className="text-gray-500 text-sm">No entries this week.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                              <th className="pb-2 font-medium">Date</th>
                              <th className="pb-2 font-medium">Fuel Type</th>
                              <th className="pb-2 font-medium text-right">Odometer</th>
                              <th className="pb-2 font-medium text-right">Liters</th>
                              <th className="pb-2 font-medium text-right">Cost</th>
                              <th className="pb-2 font-medium text-right">Consumption</th>
                            </tr>
                          </thead>
                          <tbody>
                            {week.entries.map((entry) => (
                              <tr
                                key={entry.id}
                                className="border-b border-gray-100 dark:border-gray-700 last:border-0"
                              >
                                <td className="py-2 text-gray-900 dark:text-white">
                                  {new Date(entry.date).toLocaleDateString()}
                                </td>
                                <td className="py-2 text-gray-700 dark:text-gray-300">
                                  {entry.fuelType.name}
                                </td>
                                <td className="py-2 text-right text-gray-900 dark:text-white">
                                  {entry.odometer} km
                                </td>
                                <td className="py-2 text-right text-gray-900 dark:text-white">
                                  {entry.litersAdded} L
                                </td>
                                <td className="py-2 text-right text-gray-900 dark:text-white">
                                  {entry.cost != null ? `$${entry.cost.toFixed(2)}` : "—"}
                                </td>
                                <td className="py-2 text-right text-gray-900 dark:text-white">
                                  {entry.consumptionLper100km != null
                                    ? `${entry.consumptionLper100km} L/100km`
                                    : "—"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}