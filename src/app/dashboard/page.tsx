import { getWarehouseStats, syncOverdueShipments } from "@/lib/actions"
import { DashboardClient } from "./dashboard-client"

export default async function DashboardPage() {
  // 1. Automatically sync overdue shipments before loading data
  // This makes the system "self-healing"
  await syncOverdueShipments();

  // 2. Fetch the fresh stats (now including the new 'Delayed' statuses)
  const data = await getWarehouseStats();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm">
          System automatically updated overdue shipments to 'Delayed'.
        </p>
      </div>
      <DashboardClient stats={data} />
    </div>
  )
}