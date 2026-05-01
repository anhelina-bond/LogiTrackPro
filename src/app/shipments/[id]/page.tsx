import { db } from "@/lib/db"
import { notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import AddItemForm from "./add-item-form"
import { ItemsClient } from "./items-client" // Import the new client component

export default async function ShipmentDetailsPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {

    const serverIdentity = await db.$queryRaw<any[]>`SELECT @@SERVERNAME as name`;
    console.log("APP SERVER INSTANCE:", serverIdentity[0].name);
  const { id } = await params
  const shipmentId = Number(id)

  const shipment = await db.shipment.findUnique({
    where: { id: shipmentId },
    include: {
      origin: true,
      destination: true,
      items: true,
      assignments: { include: { vehicle: true } }
    }
  })

  if (!shipment) notFound()

  const vehicle = shipment.assignments[0]?.vehicle

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold italic text-blue-900">Shipment LTP-{shipment.id}</h1>
          <p className="text-muted-foreground">{shipment.origin.city} → {shipment.destination.city}</p>
        </div>
        {vehicle && (
          <Badge variant="outline" className="p-2 border-blue-200 bg-blue-50">
            Assigned Vehicle: {vehicle.plateNumber} (Max: {vehicle.capacity}kg)
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1">
          <CardHeader><CardTitle>Add New Cargo</CardTitle></CardHeader>
          <CardContent>
            <AddItemForm shipmentId={shipmentId} />
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader><CardTitle>Current Inventory</CardTitle></CardHeader>
          <CardContent>
            {/* USE THE CLIENT COMPONENT HERE */}
            <ItemsClient items={shipment.items} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}