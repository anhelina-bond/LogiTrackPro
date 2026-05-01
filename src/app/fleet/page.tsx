import { getFleetStatus } from "@/lib/actions"
import { FleetClient } from "./fleet-client"
import { AddVehicleModal } from "./add-vehicle-modal";
import { db } from "@/lib/db";

export default async function FleetPage() {
  const fleet = await getFleetStatus();
  const warehouses = await db.warehouse.findMany(); // Fetch for the modal

  return (
    <div className="p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Fleet Management</h1>
        <AddVehicleModal warehouses={warehouses} />
      </div>
      <FleetClient data={fleet} />
    </div>
  )
}