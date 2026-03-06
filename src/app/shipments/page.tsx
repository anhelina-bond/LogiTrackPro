"use client"

import { AppTable, Column } from "@/components/app-table"
import { Badge } from "@/components/ui/badge"
import { Shipment, ShipmentStatus } from "@/types/shipment"

// 1. Mock Data based on your exact Interface
const mockShipments: Shipment[] = [
  {
    id: "LTP-1001",
    customerName: "Global Tech Corp",
    origin: "Kyiv, UA",
    destination: "Warsaw, PL",
    status: "In Transit",
    weight: 1250,
    estimatedDelivery: "2023-11-25",
  },
  {
    id: "LTP-1002",
    customerName: "Nordic Logistics",
    origin: "Berlin, DE",
    destination: "Oslo, NO",
    status: "Delivered",
    weight: 2400,
    estimatedDelivery: "2023-11-20",
  },
  {
    id: "LTP-1003",
    customerName: "Fast-Track Retail",
    origin: "Paris, FR",
    destination: "Madrid, ES",
    status: "Delayed",
    weight: 500,
    estimatedDelivery: "2023-11-22",
  },
  {
    id: "LTP-1004",
    customerName: "Oceanic Goods",
    origin: "Odessa, UA",
    destination: "Hamburg, DE",
    status: "Pending",
    weight: 4200,
    estimatedDelivery: "2023-11-30",
  },
]

// 2. Helper function to style badges based on status
const getStatusBadge = (status: ShipmentStatus) => {
  const styles: Record<ShipmentStatus, string> = {
    "In Transit": "bg-blue-100 text-blue-800 hover:bg-blue-100",
    "Delivered": "bg-green-100 text-green-800 hover:bg-green-100",
    "Delayed": "bg-red-100 text-red-800 hover:bg-red-100",
    "Pending": "bg-gray-100 text-gray-800 hover:bg-gray-100",
  }
  return <Badge className={styles[status]}>{status}</Badge>
}

export default function ShipmentsPage() {
  // 3. Define Columns using your interface
  const columns: Column<Shipment>[] = [
    { 
      header: "ID", 
      accessor: (item) => <span className="font-mono font-medium">{item.id}</span> 
    },
    { header: "Customer", accessor: "customerName" },
    { 
      header: "Route", 
      accessor: (item) => (
        <div className="text-sm">
          <span className="text-muted-foreground">{item.origin}</span>
          <span className="mx-2">→</span>
          <span>{item.destination}</span>
        </div>
      ) 
    },
    { 
      header: "Status", 
      accessor: (item) => getStatusBadge(item.status) 
    },
    { 
      header: "Weight", 
      accessor: (item) => `${item.weight.toLocaleString()} kg` 
    },
    { 
      header: "Est. Delivery", 
      accessor: "estimatedDelivery" 
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Shipments</h1>
        <p className="text-muted-foreground">
          Manage and monitor all cargo movements across the network.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <AppTable 
          data={mockShipments} 
          columns={columns} 
          caption="A comprehensive list of all shipments registered in LogiTrack Pro." 
        />
      </div>
    </div>
  )
}