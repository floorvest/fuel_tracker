"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface WeekEntry {
  id: string;
  date: string;
  odometer: number;
  litersAdded: number;
  cost: number | null;
  fuelType: { name: string };
}

interface WeeklySummary {
  weekStart: string;
  weekEnd: string;
  totalLiters: number;
  totalCost: number;
  entryCount: number;
  entries: WeekEntry[];
}

export default function CalendarPage() {
  const [weeks, setWeeks] = useState<WeeklySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedWeek, setExpandedWeek] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/calendar/weekly")
      .then((r) => r.json())
      .then((data) => setWeeks(data.weeks || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  };

  const formatWeekLabel = (week: WeeklySummary) => {
    const start = new Date(week.weekStart);
    const end = new Date(week.weekEnd);
    const startStr = start.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const endStr = end.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    return `${startStr} – ${endStr}`;
  };

  if (loading) {
    return <p className="text-gray-500 py-8 text-center">Loading calendar...</p>;
  }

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

      {weeks.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-12 text-center">
          <p className="text-gray-500 mb-4">No fuel entries yet. Start tracking to see your weekly compilation!</p>
          <Link
            href="/entries/new"
            className="text-blue-600 hover:text-blue-500 font-medium"
          >
            Add your first entry
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {weeks.map((week) => {
            const isExpanded = expandedWeek === week.weekStart;
            return (
              <div
                key={week.weekStart}
                className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden"
              >
                {/* Week summary row */}
                <button
                  onClick={() => setExpandedWeek(isExpanded ? null : week.weekStart)}
                  className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors text-left"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold text-gray-500 dark:text-gray-400 w-10">
                      {`W${getWeekNumber(new Date(week.weekStart))}`}
                    </span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white min-w-[180px]">
                      {formatWeekLabel(week)}
                    </span>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <span className="text-xs text-gray-500 dark:text-gray-400 block">
                        Fuel Used
                      </span>
                      <span className="text-sm font-bold text-blue-600">
                        {week.totalLiters.toFixed(2)} L
                      </span>
                    </div>
                    <div className="text-right min-w-[80px]">
                      <span className="text-xs text-gray-500 dark:text-gray-400 block">
                        Cost
                      </span>
                      <span className="text-sm font-bold text-blue-600">
                        ${week.totalCost.toFixed(2)}
                      </span>
                    </div>
                    <div className="text-right min-w-[60px]">
                      <span className="text-xs text-gray-500 dark:text-gray-400 block">
                        Entries
                      </span>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {week.entryCount}
                      </span>
                    </div>
                    <svg
                      className={`w-5 h-5 text-gray-400 transition-transform ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>

                {/* Expanded detail rows */}
                {isExpanded && (
                  <div className="border-t border-gray-200 dark:border-gray-700">
                    <div className="px-6 py-3 bg-gray-50 dark:bg-gray-700 flex text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                      <span className="flex-1">Date</span>
                      <span className="w-24 text-right">Odometer</span>
                      <span className="w-20 text-right">Liters</span>
                      <span className="w-20 text-right">Cost</span>
                      <span className="w-24 text-right">Fuel Type</span>
                    </div>
                    {week.entries.map((entry) => (
                      <div
                        key={entry.id}
                        className="px-6 py-3 flex items-center text-sm border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750"
                      >
                        <span className="flex-1 text-gray-900 dark:text-white">
                          {formatDate(entry.date)}
                        </span>
                        <span className="w-24 text-right text-gray-600 dark:text-gray-400">
                          {entry.odometer.toLocaleString()} km
                        </span>
                        <span className="w-20 text-right text-gray-600 dark:text-gray-400">
                          {entry.litersAdded} L
                        </span>
                        <span className="w-20 text-right text-gray-600 dark:text-gray-400">
                          {entry.cost != null ? `$${entry.cost.toFixed(2)}` : "—"}
                        </span>
                        <span className="w-24 text-right text-gray-600 dark:text-gray-400">
                          {entry.fuelType.name}
                        </span>
                      </div>
                    ))}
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

/** Returns ISO week number (1–53). */
function getWeekNumber(d: Date): number {
  const temp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  return Math.ceil(((temp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}