"use client";

import { useRouter } from "next/navigation";
import FuelTypeForm from "@/components/FuelTypeForm";

export default function NewFuelTypePage() {
  const router = useRouter();

  const handleSubmit = async (data: { name: string; unit: string; description?: string }) => {
    const res = await fetch("/api/fuel-types", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to create");
    }

    router.push("/fuel-types");
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Add Fuel Type</h1>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
        <FuelTypeForm onSubmit={handleSubmit} submitLabel="Create Fuel Type" />
      </div>
    </div>
  );
}