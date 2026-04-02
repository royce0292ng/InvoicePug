"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { VehicleForm } from "@/components/vehicles/VehicleForm";
import {
  createVehicle,
  updateVehicle,
  deleteVehicle,
} from "@/app/(app)/vehicles/actions";

interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number | null;
  vin: string;
  registration: string;
  odometer: number | null;
  colour: string;
}

interface VehicleSectionProps {
  customerId: string;
  vehicles: Vehicle[];
}

export function VehicleSection({ customerId, vehicles }: VehicleSectionProps) {
  const router = useRouter();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSuccess() {
    setShowAddForm(false);
    setEditingId(null);
    router.refresh();
  }

  function handleDelete(vehicleId: string) {
    if (!window.confirm("Delete this vehicle? This cannot be undone.")) return;
    startTransition(async () => {
      const result = await deleteVehicle(vehicleId);
      if (result && "error" in result) {
        window.alert(result.error);
      } else {
        router.refresh();
      }
    });
  }

  return (
    <div>
      <div className="space-y-2 mb-3">
        {vehicles.length === 0 && !showAddForm && (
          <p className="text-sm text-gray-400 py-2 text-center">
            No vehicles registered yet.
          </p>
        )}

        {vehicles.map((vehicle) =>
          editingId === vehicle.id ? (
            <div
              key={vehicle.id}
              className="rounded-lg border border-amber-200 bg-amber-50 p-4"
            >
              <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-3">
                Editing Vehicle
              </p>
              <VehicleForm
                customerId={customerId}
                defaultValues={vehicle}
                action={(data) => updateVehicle(vehicle.id, data)}
                onSuccess={handleSuccess}
                onCancel={() => setEditingId(null)}
                submitLabel="Update Vehicle"
              />
            </div>
          ) : (
            <div
              key={vehicle.id}
              className="flex items-start justify-between p-3 border border-gray-200 rounded-lg bg-white"
            >
              <div>
                <p className="font-medium text-gray-900 text-sm">
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </p>
                <div className="flex flex-wrap items-center gap-x-2 mt-0.5 text-xs text-gray-500">
                  {vehicle.registration && (
                    <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded">
                      {vehicle.registration}
                    </span>
                  )}
                  {vehicle.colour && <span>{vehicle.colour}</span>}
                  {vehicle.odometer != null && (
                    <span>{vehicle.odometer.toLocaleString()} km</span>
                  )}
                </div>
                {vehicle.vin && (
                  <p className="text-xs text-gray-400 font-mono mt-0.5">
                    VIN: {vehicle.vin}
                  </p>
                )}
              </div>
              <div className="flex gap-1 ml-3 shrink-0">
                <button
                  onClick={() => setEditingId(vehicle.id)}
                  className="p-1.5 text-gray-400 hover:text-amber-600 transition-colors rounded"
                  title="Edit vehicle"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => handleDelete(vehicle.id)}
                  disabled={isPending}
                  className="p-1.5 text-gray-400 hover:text-red-500 transition-colors rounded"
                  title="Delete vehicle"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          )
        )}
      </div>

      {showAddForm ? (
        <div className="rounded-lg border border-dashed border-amber-300 bg-amber-50 p-4">
          <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-3">
            New Vehicle
          </p>
          <VehicleForm
            customerId={customerId}
            action={createVehicle}
            onSuccess={handleSuccess}
            onCancel={() => setShowAddForm(false)}
            submitLabel="Add Vehicle"
          />
        </div>
      ) : (
        <button
          onClick={() => setShowAddForm(true)}
          className="w-full py-2 border-2 border-dashed border-gray-200 rounded-lg text-sm text-gray-400 hover:border-amber-300 hover:text-amber-600 transition-colors"
        >
          + Add Vehicle
        </button>
      )}
    </div>
  );
}
