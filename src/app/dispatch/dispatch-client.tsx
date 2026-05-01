"use client"

import { useState, useMemo, useTransition } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MapPin, Truck, User, ArrowRight, Clock, CheckCircle2, Loader2, AlertCircle } from "lucide-react"
import { createAssignment } from "@/lib/actions"

export function DispatchClient({ shipments, drivers, vehicles, operatorId }: any) {
  const [selectedShipment, setSelectedShipment] = useState<any | null>(null)
  const [selectedDriver, setSelectedDriver] = useState<any | null>(null)
  const [selectedVehicle, setSelectedVehicle] = useState<any | null>(null)
  const [isPending, startTransition] = useTransition()
  

  const SOON_THRESHOLD_MS = 24 * 60 * 60 * 1000; // 24 Hours

  // --- TIERED DRIVER LOGIC ---
  const prioritizedDrivers = useMemo(() => {
    if (!selectedShipment) return []
    const originId = selectedShipment.originId

    return drivers.map((d: any) => {
      const activeAssignment = d.assignments[0];
      const isSoon = activeAssignment ? (new Date(activeAssignment.shipment.estimatedDelivery).getTime() - Date.now() < SOON_THRESHOLD_MS) : false;

      // Tier 1: Available & On-site
      if (d.status === "Available" && d.warehouseId === originId) 
        return { ...d, tier: 1, label: "On-site", color: "bg-green-600" }
      
      // Tier 2: Inbound & Soon (Coming to this origin within 24h)
      if (d.status === "On Trip" && activeAssignment?.shipment.destinationId === originId && isSoon) 
        return { ...d, tier: 2, label: "Inbound (Soon)", color: "bg-blue-600", arrival: activeAssignment.shipment.estimatedDelivery }

      // Tier 3: Available Elsewhere
      if (d.status === "Available" && d.warehouseId !== originId) 
        return { ...d, tier: 3, label: "Needs Relocation", color: "bg-slate-500" }

      return { ...d, tier: 4 } // Busy or not coming here
    })
    .filter((d: any) => d.tier <= 3)
    .sort((a: any, b: any) => a.tier - b.tier)
  }, [selectedShipment, drivers])

  // --- TIERED VEHICLE LOGIC ---
  const prioritizedVehicles = useMemo(() => {
    if (!selectedShipment) return []
    
    const originId = selectedShipment.originId;
    
    // Directly use the pre-calculated weight from our SQL query
    // We use Number() because BigInt/Decimal from SQL can sometimes arrive as strings
    const shipmentWeight = Number(selectedShipment.totalWeight) || 0;
  
    return vehicles.map((v: any) => {
      const activeAssignment = v.assignments[0];
      const isSoon = activeAssignment 
        ? (new Date(activeAssignment.shipment.estimatedDelivery).getTime() - Date.now() < SOON_THRESHOLD_MS) 
        : false;
  
      // --- NEW WEIGHT CHECK ---
      const fitsCargo = v.capacity >= shipmentWeight;
  
      // If it doesn't fit, we assign it Tier 5 (Hidden/Disabled)
      if (!fitsCargo) {
        return { ...v, tier: 5, label: "Insufficient Capacity", color: "bg-red-500" }
      }
  
      // Tier 1: Available & On-site & Fits
      if (v.status === "Available" && v.warehouseId === originId) 
        return { ...v, tier: 1, label: "In Yard", color: "bg-green-600" }
      
      // Tier 2: Inbound & Soon & Fits
      if (v.status === "In Transit" && activeAssignment?.shipment.destinationId === originId && isSoon) 
        return { ...v, tier: 2, label: "Inbound (Soon)", color: "bg-blue-600", arrival: activeAssignment.shipment.estimatedDelivery }
  
      // Tier 3: Available elsewhere & Fits
      if (v.status === "Available") 
        return { ...v, tier: 3, label: "Other Branch", color: "bg-slate-500" }
  
      return { ...v, tier: 4 } // Busy
    })
    // Filter out Tier 4 (Busy) and Tier 5 (Too small)
    .filter((v: any) => v.tier <= 3) 
    .sort((a: any, b: any) => a.tier - b.tier)
  }, [selectedShipment, vehicles])

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[70vh]">
        
        {/* 1. SHIPMENTS */}
        <Card className="flex flex-col border-blue-200">
          <CardHeader className="py-3 border-b bg-blue-50">
            <CardTitle className="text-xs font-bold uppercase text-blue-700">Pending Cargo</CardTitle>
          </CardHeader>
          <ScrollArea className="flex-1 p-4">
              {shipments
                .sort((a: { isRescue: number }, b: { isRescue: number }) => b.isRescue - a.isRescue) // Sort 1 (Rescue) before 0 (New)
                .map((s: any) => (
                  <div 
                    key={s.id} 
                    onClick={() => { setSelectedShipment(s); setSelectedDriver(null); setSelectedVehicle(null); }}
                    className={`p-3 mb-2 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedShipment?.id === s.id 
                        ? "border-blue-600 bg-blue-50 shadow-md" 
                        : s.isRescue 
                          ? "border-red-200 bg-red-50/30" // Subtle red for rescue items
                          : "border-transparent bg-white shadow-sm"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <p className="text-xs font-mono font-bold">LTP-{s.id}</p>
                      {s.isRescue === 1 && (
                        <Badge className="bg-red-600 animate-pulse text-[10px]">
                          <AlertCircle className="w-3 h-3 mr-1" /> Need Re-assignment
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm mt-2">
                      <span className="font-semibold">{s.originCity}</span>
                      <ArrowRight className="w-3 h-3 text-slate-400" />
                      <span className="font-semibold">{s.destinationCity}</span>
                    </div>

                    {s.isRescue === 1 && (
                      <p className="text-[10px] text-red-600 font-medium mt-2 italic">
                        * Delay caused by vehicle breakdown
                      </p>
                    )}
                  </div>
                ))}
            </ScrollArea>
        </Card>

        {/* 2. DRIVERS */}
        <Card className={`flex flex-col transition-opacity ${!selectedShipment && "opacity-50"}`}>
          <CardHeader className="py-3 border-b bg-slate-50">
            <CardTitle className="text-xs font-bold uppercase">Optimal Drivers</CardTitle>
          </CardHeader>
          <ScrollArea className="flex-1 p-4">
            {prioritizedDrivers.map((d: any) => (
              <div 
                key={d.id} 
                onClick={() => setSelectedDriver(d)}
                className={`p-3 mb-2 rounded-lg border-2 cursor-pointer ${selectedDriver?.id === d.id ? "border-green-600 bg-green-50" : "border-slate-100 bg-white"}`}
              >
                <div className="flex justify-between items-start">
                  <p className="font-bold text-sm">{d.user.lastName}, {d.user.firstName}</p>
                  <Badge className={`${d.color} text-[10px]`}>{d.label}</Badge>
                </div>
                {d.tier === 2 && (
                    <div className="mt-2 flex items-center gap-1 text-[10px] text-blue-700 font-medium">
                        <Clock className="w-3 h-3" /> Arriving {new Date(d.arrival).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                )}
              </div>
            ))}
          </ScrollArea>
        </Card>

        {/* 3. VEHICLES */}
        <Card className={`flex flex-col transition-opacity ${!selectedDriver && "opacity-50"}`}>
          <CardHeader className="py-3 border-b bg-slate-50">
            <CardTitle className="text-xs font-bold uppercase">Optimal Vehicles</CardTitle>
          </CardHeader>
          <ScrollArea className="flex-1 p-4">
            {prioritizedVehicles.map((v: any) => (
              <div 
                key={v.id} 
                onClick={() => setSelectedVehicle(v)}
                className={`p-3 mb-2 rounded-lg border-2 cursor-pointer ${selectedVehicle?.id === v.id ? "border-orange-600 bg-orange-50" : "border-slate-100 bg-white"}`}
              >
                <div className="flex justify-between items-start">
                  <p className="font-bold text-sm">{v.plateNumber}</p>
                  <Badge className={`${v.color} text-[10px]`}>{v.label}</Badge>
                </div>
                <div className="mt-2 flex justify-between items-center text-[10px]">
                    <span className="text-muted-foreground">Cargo: {Number(selectedShipment.totalWeight)}kg</span>
                    <span className={`font-bold ${v.capacity < selectedShipment.totalWeight ? 'text-red-500' : 'text-green-600'}`}>
                        Limit: {v.capacity}kg
                    </span>
                </div>
                {v.tier === 2 && (
                    <div className="mt-2 flex items-center gap-1 text-[10px] text-blue-700 font-medium">
                        <Clock className="w-3 h-3" /> Due back: {new Date(v.arrival).toLocaleDateString()}
                    </div>
                )}
              </div>
            ))}
          </ScrollArea>
        </Card>
      </div>

      {/* FOOTER */}
      <div className="bg-slate-900 rounded-xl p-4 flex flex-col md:flex-row justify-between items-center gap-4 text-white shadow-2xl">
        <div className="flex gap-6">
          <SelectionSummary label="Cargo" value={selectedShipment ? `LTP-${selectedShipment.id}` : "---"} />
          <SelectionSummary label="Driver" value={selectedDriver ? selectedDriver.user.lastName : "---"} />
          <SelectionSummary label="Vehicle" value={selectedVehicle ? selectedVehicle.plateNumber : "---"} />
        </div>
        
        <Button 
          disabled={!selectedVehicle || isPending}
          onClick={() => {
            startTransition(async () => {
                const res = await createAssignment(selectedShipment.id, selectedDriver.id, selectedVehicle.id, operatorId);
                if(res.success) {
                    setSelectedShipment(null); setSelectedDriver(null); setSelectedVehicle(null);
                    alert("Dispatch Confirmed!");
                }
            })
          }}
          className="bg-blue-600 hover:bg-blue-500 min-w-50"
        >
          {isPending ? <Loader2 className="animate-spin" /> : "Execute Dispatch"}
        </Button>
      </div>
    </div>
  )
}

function SelectionSummary({ label, value }: { label: string, value: string }) {
    return (
        <div>
            <p className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">{label}</p>
            <p className="text-sm font-semibold">{value}</p>
        </div>
    )
}