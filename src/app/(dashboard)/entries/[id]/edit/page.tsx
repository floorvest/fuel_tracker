"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import FuelEntryForm from "@/components/FuelEntryForm";

interface Entry {
  id: string;
  fuelTypeId: string;
  date: string;
  odometer: number;
  litersAdded: number;
  cost: number | null;
}

export default function EditEntryPage() {
  const params = useParams();
  const router = useRouter();
  const [entry, setEntry] = useState<Entry | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/entries/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          router.push("/entries");
          return;
        }
        setEntry({
          id: data.id,
          fuelTypeId: data.fuelTypeId,
          date: new Date(data.date).toISOString().slice(0, 10),
          odometer: data.odometer,
          litersAdded: data.litersAdded,
          cost: data.cost,
        });
      })
      .catch(() => router.push("/entries"))
      .finally(() => setLoading(false));
  }, [params.id, router]);

  const handleSubmit = async (data: {
    fuelTypeId: string;
    date: string;
    odometer: string;
    litersAdded: string;
    cost: string;
  }) => {
    const res = await fetch(`/api/entries/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to update");
    }

    router.push("/entries");
  };

  if (loading) {
    return <p className="text-gray-500 py-8 text-center">Loading...</p>;
  }

  if (!entry) return null;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Fuel Entry</h1>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
        <FuelEntryForm
          initialData={entry}
          onSubmit={handleSubmit}
          submitLabel="Update Entry"
        />
      </div>
    </div>
  );
}