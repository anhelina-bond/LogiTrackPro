"use client"

import { useState } from "react"
import { AppTable, Column } from "@/components/app-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { MapPin, Navigation, AlertTriangle, CheckCircle, Truck, Play, Coffee } from "lucide-react"
import { updateShipmentStatus, startShipmentTrip, toggleShiftStatus, reportBreakdown } from "@/lib/actions"

export function DriverTasksClient({ initialTasks, driverId, currentStatus, vehicle }: any) {
  const [isReporting, setIsReporting] = useState(false);
  const [issueDesc, setIssueDesc] = useState("");

  const handleBreakdown = async () => {
    const res = await reportBreakdown(vehicle.id, issueDesc);
    if (res.success) {
      setIsReporting(false);
      alert("Breakdown reported. Dispatcher has been notified.");
    }
  };

  const columns: Column<any>[] = [
    { 
      header: "Shipment", 
      accessor: (item) => (
        <div className="flex flex-col">
            <span className="font-bold text-blue-700">LTP-{item.ShipmentID}</span>
            <span className="text-[10px] text-muted-foreground uppercase">{item.ShipmentStatus}</span>
        </div>
      )
    },
    { 
      header: "Route Info", 
      accessor: (item) => (
        <div className="flex flex-col gap-1 py-1">
          <div className="flex items-center gap-2 text-sm font-medium">
             <div className="w-2 h-2 rounded-full bg-slate-300" /> {item.Origin}
          </div>
          <div className="flex items-center gap-2 text-sm font-bold text-red-600">
             <div className="w-2 h-2 rounded-full bg-red-500" /> {item.Destination}
          </div>
        </div>
      ) 
    },
    {
      header: "Trip Control",
      accessor: (item) => (
        <div className="flex gap-2">
          {item.ShipmentStatus === "Pending" ? (
            <Button size="sm" className="bg-blue-600" onClick={() => startShipmentTrip(item.ShipmentID, driverId)}>
                <Play className="w-3 h-3 mr-1" /> Start Trip
            </Button>
          ) : (
            <>
              <Button size="sm" variant="outline" onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${item.DestinationAddress}`)}>
                <Navigation className="w-3 h-3 mr-1" /> GPS
              </Button>
              <Button size="sm" className="bg-green-600" onClick={() => updateShipmentStatus(item.ShipmentID, "Delivered")}>
                <CheckCircle className="w-3 h-3 mr-1" /> Complete
              </Button>
            </>
          )}
        </div>
      )
    }
  ]

  return (
    <div className="space-y-6">
      {/* DRIVER STATUS HEADER */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-slate-900 text-white">
          <CardContent className="pt-6 flex justify-between items-center">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Duty Status</p>
              <p className="text-xl font-bold">{currentStatus === "Available" ? "🟢 On Duty" : "🛌 Off Duty"}</p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => toggleShiftStatus(driverId, currentStatus)}>
              {currentStatus === "Available" ? <Coffee className="w-4 h-4 mr-2" /> : <Truck className="w-4 h-4 mr-2" />}
              {currentStatus === "Available" ? "Go to Break" : "Start Shift"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6 flex justify-between items-center">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Current Vehicle</p>
              <p className="text-xl font-bold">{vehicle ? vehicle.plateNumber : "None Assigned"}</p>
            </div>
            {vehicle && (
                <Dialog open={isReporting} onOpenChange={setIsReporting}>
                    <DialogTrigger asChild>
                        <Button variant="destructive" size="sm">
                            <AlertTriangle className="w-4 h-4 mr-2" /> Report Issue
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Report Vehicle Breakdown</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <p className="text-sm text-muted-foreground">This will mark <strong>{vehicle.plateNumber}</strong> for maintenance and notify dispatch.</p>
                            <Textarea 
                                placeholder="Describe the issue (e.g. Flat tire, Engine overheating...)" 
                                value={issueDesc}
                                onChange={(e: any) => setIssueDesc(e.target.value)}
                            />
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsReporting(false)}>Cancel</Button>
                            <Button variant="destructive" onClick={handleBreakdown}>Submit Report</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
          </CardContent>
        </Card>

        <Card className="bg-blue-600 text-white">
          <CardContent className="pt-6">
            <p className="text-[10px] font-bold text-blue-200 uppercase">Active Tasks</p>
            <p className="text-xl font-bold">{initialTasks.length} Assignments</p>
          </CardContent>
        </Card>
      </div>

      {/* TASKS TABLE */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="p-4 border-b bg-slate-50 flex justify-between items-center">
            <h2 className="font-bold">Active Manifest</h2>
            <Badge variant="outline" className="bg-white">{new Date().toLocaleDateString()}</Badge>
        </div>
        <AppTable 
          data={initialTasks} 
          columns={columns} 
          caption="Complete your safety inspection before starting any trip." 
        />
      </div>
    </div>
  )
}