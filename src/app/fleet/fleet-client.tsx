"use client"

import { useSession } from "next-auth/react"
import { AppTable, Column } from "@/components/app-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Wrench } from "lucide-react"
import { resolveMaintenanceAction } from "@/lib/actions"
import { FleetStatusView } from "@/types/views"

export function FleetClient({ data }: { data: FleetStatusView[] }) {
  const { data: session } = useSession()
  const role = (session?.user as any)?.role
  
  // Only Admin and Operator can clear maintenance flags
  const canManageFleet = role === "Admin" || role === "Operator";

  const columns: Column<FleetStatusView>[] = [
    { header: "Plate Number", accessor: "plateNumber" },
    { header: "Type", accessor: "type" },
    { header: "Location", accessor: "CurrentLocation" },
    { 
      header: "Capacity", 
      accessor: (item) => `${item.capacity.toLocaleString()} kg` 
    },
    { 
      header: "Status", 
      accessor: (item) => (
        <Badge 
          variant={item.status === "Maintenance" ? "destructive" : "default"}
          className={item.status === "Available" ? "bg-green-600" : ""}
        >
          {item.status === "Maintenance" && <Wrench className="w-3 h-3 mr-1" />}
          {item.status}
        </Badge>
      ) 
    },
    {
      header: "Actions",
      accessor: (item) => {
        // Only show button if vehicle is broken AND user has permission
        if (item.status === "Maintenance" && canManageFleet) {
          return (
            <Button 
              size="sm" 
              variant="outline" 
              className="text-green-600 border-green-200 hover:bg-green-50 hover:text-green-700"
              onClick={async () => {
                const cost = prompt(`Enter repair cost for ${item.plateNumber} ($):`, "0");
                if (cost !== null) {
                  const res = await resolveMaintenanceAction(item.id, Number(cost));
                  if (!res.success) alert(res.error);
                }
              }}
            >
              <CheckCircle2 className="w-3 h-3 mr-1" /> Mark Fixed
            </Button>
          )
        }
        return <span className="text-muted-foreground text-xs italic">No actions</span>;
      }
    }
  ];

  return (
    <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
      <AppTable 
        data={data} 
        columns={columns} 
        caption="Real-time fleet status and maintenance control." 
      />
    </div>
  );
}