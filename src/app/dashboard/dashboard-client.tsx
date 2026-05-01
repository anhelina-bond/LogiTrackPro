"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { WarehouseEfficiencyView } from "@/types/views"

interface DashboardClientProps {
  // Changed this from 'data' to 'stats' to match your function logic
  stats: WarehouseEfficiencyView[]
}

export function DashboardClient({ stats }: DashboardClientProps) {
  return (
    <div className="p-0 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((city) => (
          <Card key={city.name} className="shadow-sm border-slate-200">
            <CardHeader className="bg-slate-50/50 border-b pb-3">
              <CardTitle className="text-lg font-bold text-slate-800">
                {city.name} Hub
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Outgoing Shipments:</span>
                <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  {Number(city.OutgoingCount)}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm mt-3">
                <span className="text-muted-foreground">Incoming Shipments:</span>
                <span className="font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded">
                  {Number(city.IncomingCount)}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}