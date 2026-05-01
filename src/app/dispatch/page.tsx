import { db } from "@/lib/db"
import { DispatchClient } from "./dispatch-client"
import { auth } from "@/auth"

export default async function DispatchPage() {
  const session = await auth();
  const operatorId = Number(session?.user?.id); 

  // 1. All Pending Shipments
  // src/app/dispatch/page.tsx

const shipments = await db.$queryRaw<any[]>`
  SELECT 
    s.id, 
    s.originId, 
    s.destinationId, 
    s.status,
    s.estimatedDelivery,
    o.city as originCity,
    d.city as destinationCity,
    CAST(ISNULL(SUM(si.weight), 0) AS FLOAT) as totalWeight,
  -- LOGIC: Is this a rescue?
    CASE 
      WHEN s.status = 'Delayed' AND v.status = 'Maintenance' THEN 1 
      ELSE 0 
    END as isRescue
  FROM Shipment s
  JOIN Warehouse o ON s.originId = o.id
  JOIN Warehouse d ON s.destinationId = d.id
  LEFT JOIN ShipmentItem si ON s.id = si.shipmentId
  -- Join to check current vehicle status
  LEFT JOIN Assignment a ON s.id = a.shipmentId
  LEFT JOIN Vehicle v ON a.vehicleId = v.id
  WHERE s.status = 'Pending' 
    OR (s.status = 'Delayed' AND v.status = 'Maintenance')
  GROUP BY s.id, s.originId, s.destinationId, s.status, s.estimatedDelivery, o.city, d.city, v.status
`;


  const [ drivers, vehicles] = await Promise.all([ 
    
    
    // 2. All Drivers who aren't on break (Available OR On Trip)
    db.driver.findMany({
      where: { status: { in: ['Available', 'On Trip'] } },
      include: { 
        user: true,
        assignments: {
          where: { shipment: { status: { in: ['Pending', 'In Transit'] } } },
          include: { shipment: true }
        }
      }
    }),

    // 3. All Vehicles (Available OR In Transit)
    db.vehicle.findMany({
      where: { status: { in: ['Available', 'In Transit'] } },
      include: {
        assignments: {
          where: { shipment: { status: { in: ['Pending', 'In Transit'] } } },
          include: { shipment: true }
        }
      }
    }),
  ])

  return (
    <div className="p-6">
      <DispatchClient 
        shipments={shipments} 
        drivers={drivers} 
        vehicles={vehicles} 
        operatorId={operatorId} 
      />
    </div>
  )
}