"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import FuelTypeForm from "@/components/FuelTypeForm";

interface FuelType {
  id: string;
  name: string;
  unit: string;
  description?: string;
}

export default function EditFuelTypePage() {
  const params = useParams();
  const router = useRouter();
  const [fuelType, setFuelType] = useState<FuelType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/fuel-types/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          router.push("/fuel-types");
          return;
        }
        setFuelType(data);
      })
      .catch(() => router.push("/fuel-types"))
      .finally(() => setLoading(false));
  }, [params.id, router]);

  const handleSubmit = async (data: { name: string; unit: string; description?: string }) => {
    const res = await fetch(`/api/fuel-types/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to update");
    }

    router.push("/fuel-types");
  };

  if (loading) {
    return <p className="text-gray-500 py-8 text-center">Loading...</p>;
  }

  if (!fuelType) return null;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Fuel Type</h1>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
        <FuelTypeForm
          initialData={fuelType}
          onSubmit={handleSubmit}
          submitLabel="Update Fuel Type"
        />
      </div>
    </div>
  );
}