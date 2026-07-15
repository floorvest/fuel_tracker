"use client";

import { useState, useEffect } from "react";

interface FuelType {
  id: string;
  name: string;
  unit: string;
}

interface FuelEntry {
  id?: string;
  fuelTypeId: string;
  date: string;
  odometer: string;
  litersAdded: string;
  cost: string;
}

interface Props {
  initialData?: FuelEntry;
  onSubmit: (data: FuelEntry) => Promise<void>;
  submitLabel?: string;
}

export default function FuelEntryForm({ initialData, onSubmit, submitLabel = "Save" }: Props) {
  const [fuelTypes, setFuelTypes] = useState<FuelType[]>([]);
  const [fuelTypeId, setFuelTypeId] = useState(initialData?.fuelTypeId || "");
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().slice(0, 10));
  const [odometer, setOdometer] = useState(initialData?.odometer || "");
  const [litersAdded, setLitersAdded] = useState(initialData?.litersAdded || "");
  const [cost, setCost] = useState(initialData?.cost || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/fuel-types")
      .then((r) => r.json())
      .then(setFuelTypes)
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!fuelTypeId) { setError("Fuel type is required"); return; }
    if (!date) { setError("Date is required"); return; }
    if (!odometer || parseFloat(odometer) <= 0) { setError("Valid odometer reading is required"); return; }
    if (!litersAdded || parseFloat(litersAdded) <= 0) { setError("Valid liters amount is required"); return; }

    setLoading(true);
    try {
      await onSubmit({ fuelTypeId, date, odometer, litersAdded, cost });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      <div>
        <label htmlFor="fuelTypeId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Fuel Type <span className="text-red-500">*</span>
        </label>
        <select
          id="fuelTypeId"
          value={fuelTypeId}
          onChange={(e) => setFuelTypeId(e.target.value)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          required
        >
          <option value="">Select fuel type...</option>
          {fuelTypes.map((ft) => (
            <option key={ft.id} value={ft.id}>
              {ft.name} ({ft.unit})
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Date <span className="text-red-500">*</span>
        </label>
        <input
          id="date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          required
        />
      </div>
      <div>
        <label htmlFor="odometer" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Odometer (km) <span className="text-red-500">*</span>
        </label>
        <input
          id="odometer"
          type="number"
          step="0.1"
          value={odometer}
          onChange={(e) => setOdometer(e.target.value)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          placeholder="Current odometer reading"
          required
        />
      </div>
      <div>
        <label htmlFor="litersAdded" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Liters Added <span className="text-red-500">*</span>
        </label>
        <input
          id="litersAdded"
          type="number"
          step="0.01"
          value={litersAdded}
          onChange={(e) => setLitersAdded(e.target.value)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          placeholder="Amount of fuel"
          required
        />
      </div>
      <div>
        <label htmlFor="cost" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Total Cost
        </label>
        <input
          id="cost"
          type="number"
          step="0.01"
          value={cost}
          onChange={(e) => setCost(e.target.value)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          placeholder="Optional"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}