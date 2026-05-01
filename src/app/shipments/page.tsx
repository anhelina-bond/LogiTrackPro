// src/app/shipments/page.tsx
import { db } from "@/lib/db"
import { ShipmentsClient } from "./shipments-client"
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function ShipmentsPage() {
  // 1. Fetch raw data only (Serializable)
  const shipments = await db.shipment.findMany({
    include: {
      origin: true,
      destination: true,
      items: true,
    },
  });

  const warehouses = await db.warehouse.findMany(); 

  // 2. Pass ONLY the data to the Client Component
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-3xl font-bold">Shipment Management</h1>
      <ShipmentsClient initialData={shipments} warehouses={warehouses} />
      <div className="flex justify-between items-center">
      <Button asChild>
        <Link href="/shipments/create">
          <Plus className="mr-2 h-4 w-4" /> New Shipment
        </Link>
      </Button>
    </div>
    </div>
  )
}