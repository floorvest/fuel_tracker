"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";

interface Summary {
  totalEntries: number;
  totalLiters: number;
  totalCost: number;
  averageConsumption: number | null;
  lastEntry: {
    id: string;
    date: string;
    odometer: number;
    litersAdded: number;
    cost: number | null;
    consumptionLper100km: number | null;
    fuelType: { name: string };
  } | null;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "authenticated") {
      setError(null);
      fetch("/api/dashboard/summary")
        .then((r) => r.json())
        .then(setSummary)
        .catch((err) => {
          console.error("Failed to load dashboard summary:", err);
          setError("Failed to load dashboard. Please try again.");
        })
        .finally(() => setLoading(false));
    }
  }, [status]);

  if (status === "loading" || loading) {
    return (
      <div className="flex justify-center py-12">
        <p className="text-gray-500">Loading dashboard...</p>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Welcome, {session.user?.name || session.user?.email}!
      </h1>

      {error ? (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">{error}</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Entries</p>
              <p className="text-3xl font-bold text-blue-600">{summary?.totalEntries || 0}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Liters</p>
              <p className="text-3xl font-bold text-blue-600">
                {summary?.totalLiters?.toFixed(2) || "0.00"} L
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Cost</p>
              <p className="text-3xl font-bold text-blue-600">
                {summary?.totalCost != null ? `$${summary.totalCost.toFixed(2)}` : "—"}
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
              <p className="text-sm text-gray-500 dark:text-gray-400">Avg Consumption</p>
              <p className="text-3xl font-bold text-blue-600">
                {summary?.averageConsumption != null
                  ? `${summary.averageConsumption} L/100km`
                  : "—"}
              </p>
            </div>
          </div>

          {summary?.lastEntry && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Last Refueling
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Date</span>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {new Date(summary.lastEntry.date).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Odometer</span>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {summary.lastEntry.odometer} km
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Liters</span>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {summary.lastEntry.litersAdded} L
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Fuel Type</span>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {summary.lastEntry.fuelType.name}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Cost</span>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {summary.lastEntry.cost != null ? `$${summary.lastEntry.cost.toFixed(2)}` : "—"}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Consumption</span>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {summary.lastEntry.consumptionLper100km != null
                      ? `${summary.lastEntry.consumptionLper100km} L/100km`
                      : "—"}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-4">
            <Link
              href="/entries/new"
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg"
            >
              + New Entry
            </Link>
            <Link
              href="/entries"
              className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-medium py-2 px-6 rounded-lg"
            >
              View All Entries
            </Link>
          </div>
        </>
      )}
    </div>
  );
}