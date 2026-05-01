import { db } from "@/lib/db"
import { CreateShipmentForm } from "./create-form"

export default async function CreateShipmentPage() {
  // Fetch warehouses for the dropdowns
  const warehouses = await db.warehouse.findMany({
    orderBy: { city: 'asc' }
  })

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Register New Shipment</h1>
        <p className="text-muted-foreground">Define logistics route and manifest items.</p>
      </div>
      <CreateShipmentForm warehouses={warehouses} />
    </div>
  )
}