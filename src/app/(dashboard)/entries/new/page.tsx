"use client";

import { useRouter } from "next/navigation";
import FuelEntryForm from "@/components/FuelEntryForm";

export default function NewEntryPage() {
  const router = useRouter();

  const handleSubmit = async (data: {
    fuelTypeId: string;
    date: string;
    odometer: string;
    litersAdded: string;
    cost: string;
  }) => {
    const res = await fetch("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to create");
    }

    router.push("/entries");
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Add Fuel Entry</h1>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
        <FuelEntryForm onSubmit={handleSubmit} submitLabel="Create Entry" />
      </div>
    </div>
  );
}
