"use client"

import { useSession } from "next-auth/react" 
import { AppTable, Column } from "@/components/app-table"
import { Badge } from "@/components/ui/badge"
import { useState, useMemo } from "react"
import { Input } from "@/components/ui/input"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Eye, Clock, CheckCircle, ArrowUpDown, Calendar, X, MapPin } from "lucide-react"
import Link from "next/link"
import { cancelShipment, updateShipmentStatus } from "@/lib/actions"
import { RerouteDialog } from "./reroute-dialog"

// Custom sort order for Status (Prioritize urgency)
const STATUS_ORDER = {
  "Delayed": 1,
  "Pending": 2,
  "In Transit": 3,
  "Delivered": 4,
};

export function ShipmentsClient({ initialData, warehouses }: { initialData: any[], warehouses: any[] }) {
  const [selectedForReroute, setSelectedForReroute] = useState<any | null>(null);
  const { data: session } = useSession()
  const role = (session?.user as any)?.role
  
  const [search, setSearch] = useState("")
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' } | null>(null);

  // --- FILTERING & SORTING LOGIC ---
  const processedData = useMemo(() => {
    // 1. Filter
    let filtered = initialData.filter(s => 
      s.id.toString().includes(search) || 
      s.origin.name.toLowerCase().includes(search.toLowerCase()) ||
      s.destination.name.toLowerCase().includes(search.toLowerCase())
    )

    // 2. Sort
    if (sortConfig) {
      filtered.sort((a, b) => {
        if (sortConfig.key === 'date') {
          const dateA = new Date(a.estimatedDelivery).getTime();
          const dateB = new Date(b.estimatedDelivery).getTime();
          return sortConfig.direction === 'asc' ? dateA - dateB : dateB - dateA;
        }
        
        if (sortConfig.key === 'status') {
          const orderA = STATUS_ORDER[a.status as keyof typeof STATUS_ORDER] || 99;
          const orderB = STATUS_ORDER[b.status as keyof typeof STATUS_ORDER] || 99;
          return sortConfig.direction === 'asc' ? orderA - orderB : orderB - orderA;
        }
        return 0;
      });
    }

    return filtered;
  }, [initialData, search, sortConfig]);

  const columns: Column<any>[] = [
    { header: "ID", accessor: (item) => `LTP-${item.id}` },
    { header: "Origin", accessor: (item) => item.origin.name },
    { header: "Destination", accessor: (item) => item.destination.name },
    { 
        header: "Est. Delivery", 
        accessor: (item) => (
          <div className="flex items-center gap-2">
            <Calendar className="w-3 h-3 text-slate-400" />
            <span>{new Date(item.estimatedDelivery).toLocaleDateString()}</span>
          </div>
        ) 
    },
    { 
      header: "Status", 
      accessor: (item) => (
        <Badge 
            className={
                item.status === "Delayed" ? "bg-red-100 text-red-700 border-red-200" : 
                item.status === "Delivered" ? "bg-green-100 text-green-700 border-green-200" : 
                item.status === "Cancelled" ? "bg-yellow-100 text-yellow-700 border-yellow-200" : 
                "bg-blue-50 text-blue-700 border-blue-200"
            }
            variant="outline"
        >
          {item.status}
        </Badge>
      ) 
    },
    ...(role === "Admin" || role === "Dispatcher" ? [{ 
        header: "Weight", 
        accessor: (item: any) => {
            const total = item.items?.reduce((acc: number, curr: any) => acc + curr.weight, 0) || 0;
            return `${total.toLocaleString()} kg`;
        }
    }] : []),
    {
      header: "Actions",
      accessor: (item: any) => {
        // 1. Create the boolean check
        const isDelivered = item.status === "Delivered";
        const isActive = item.status !== "Delivered" && item.status !== "Cancelled";
    
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                className="h-8 w-8 p-0"
                // Optional: Disable the entire button if delivered
                // disabled={isDelivered} 
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              
              {/* KEEP ENABLED: Usually you want to see what was inside even after delivery */}
              <DropdownMenuItem asChild>
                <Link href={`/shipments/${item.id}`} className="cursor-pointer">
                  <Eye className="mr-2 h-4 w-4" /> Manage Items
                </Link>
              </DropdownMenuItem>

              {isActive && (
                  <DropdownMenuItem onClick={() => setSelectedForReroute(item)}>
                    <MapPin className="mr-2 h-4 w-4" /> Reroute
                  </DropdownMenuItem>              
                
              )}
              
              <DropdownMenuSeparator />
    
              {/* DISABLE IF DELIVERED: Cannot log a delay for a finished shipment */}
              <DropdownMenuItem 
                onClick={() => updateShipmentStatus(item.id, "Delayed")}
                disabled={isDelivered}
                className={isDelivered ? "opacity-50 cursor-not-allowed" : ""}
              >
                <Clock className="mr-2 h-4 w-4 text-orange-500" /> Log Delay
              </DropdownMenuItem>
    
              {/* DISABLE IF DELIVERED: Cannot deliver it twice */}
              <DropdownMenuItem 
                onClick={() => updateShipmentStatus(item.id, "Delivered")}
                disabled={isDelivered}
                className={isDelivered ? "opacity-50 cursor-not-allowed" : ""}
              >
                <CheckCircle className="mr-2 h-4 w-4 text-green-500" /> Mark Delivered
              </DropdownMenuItem>
              {isActive && <>
                <DropdownMenuSeparator />
                  {/* CANCEL ACTION */}
                  <DropdownMenuItem 
                    className="text-red-600 focus:bg-red-50"
                    onClick={async () => {
                        if(confirm("Are you sure you want to cancel this shipment?")) {
                            await cancelShipment(item.id)
                        }
                    }}
                  >
                    <X className="mr-2 h-4 w-4" /> Cancel Shipment
                  </DropdownMenuItem>
              </>}
              
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    }
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-4 justify-between">
        <Input 
          placeholder="Search by ID or Warehouse..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm bg-white"
        />
        
        {/* SORTING CONTROLS */}
        <div className="flex gap-2">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="flex gap-2">
                        <ArrowUpDown className="w-4 h-4" />
                        Sort By
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel>Sort Options</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setSortConfig({ key: 'date', direction: 'asc' })}>
                        Delivery: Earliest First
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortConfig({ key: 'date', direction: 'desc' })}>
                        Delivery: Latest First
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setSortConfig({ key: 'status', direction: 'asc' })}>
                        Status (Urgency)
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortConfig({ key: null as any, direction: 'asc' })}>
                        Clear Sorting
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </div>

      <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
        <AppTable data={processedData} columns={columns} />
      </div>
      {selectedForReroute && (
        <RerouteDialog 
          open={!!selectedForReroute} 
          onOpenChange={(open) => !open && setSelectedForReroute(null)}
          shipment={selectedForReroute}
          warehouses={warehouses}
        />
      )}
    </div>
  )
}