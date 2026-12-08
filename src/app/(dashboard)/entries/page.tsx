"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface FuelEntry {
  id: string;
  date: string;
  odometer: number;
  litersAdded: number;
  cost: number | null;
  pricePerLiter: number | null;
  consumptionLper100km: number | null;
  fuelType: { name: string; unit: string };
}

export default function EntriesPage() {
  const [entries, setEntries] = useState<FuelEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEntries = () => {
    fetch("/api/entries")
      .then((r) => r.json())
      .then(setEntries)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this entry?")) return;

    const res = await fetch(`/api/entries/${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchEntries();
    } else {
      alert("Failed to delete entry");
    }
  };

  if (loading) {
    return <p className="text-gray-500 py-8 text-center">Loading entries...</p>;
  }

  const totalLitres = entries.reduce((sum, entry) => sum + entry.litersAdded, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Fuel Entries</h1>
        <Link
          href="/entries/new"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg"
        >
          + New Entry
        </Link>
      </div>

      {entries.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-12 text-center">
          <p className="text-gray-500 mb-4">No entries yet. Start tracking your fuel!</p>
          <Link
            href="/entries/new"
            className="text-blue-600 hover:text-blue-500 font-medium"
          >
            Add your first entry
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              Total litres: <span className="text-blue-600">{totalLitres.toLocaleString()} L</span>
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Date</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Odometer</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Liters</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Fuel Type</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cost</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Price/L</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">L/100km</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {new Date(entry.date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-600 dark:text-gray-400">
                      {entry.odometer.toLocaleString()} km
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-600 dark:text-gray-400">
                      {entry.litersAdded} L
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                      {entry.fuelType.name}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-600 dark:text-gray-400">
                      {entry.cost != null ? `$${entry.cost.toFixed(2)}` : "—"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-600 dark:text-gray-400">
                      {entry.pricePerLiter != null ? `$${entry.pricePerLiter}` : "—"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-gray-600 dark:text-gray-400">
                      {entry.consumptionLper100km != null
                        ? `${entry.consumptionLper100km}`
                        : "—"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium space-x-3">
                      <Link
                        href={`/entries/${entry.id}/edit`}
                        className="text-blue-600 hover:text-blue-900 dark:hover:text-blue-400"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        className="text-red-600 hover:text-red-900 dark:hover:text-red-400"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
