"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { MapPin, ArrowRight, Loader2 } from "lucide-react"
import { rerouteShipment } from "@/lib/actions"

interface RerouteDialogProps {
  shipment: any;
  warehouses: any[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RerouteDialog({ shipment, warehouses, open, onOpenChange }: RerouteDialogProps) {
  const [selectedWhId, setSelectedWhId] = useState(shipment.destinationId.toString());
  const [loading, setLoading] = useState(false);

  const handleReroute = async () => {
    setLoading(true);
    const res = await rerouteShipment(shipment.id, Number(selectedWhId));
    setLoading(false);
    
    if (res.success) {
      onOpenChange(false);
      alert(`Shipment LTP-${shipment.id} successfully rerouted.`);
    } else {
      alert(res.error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-106.25">
        <DialogHeader>
          <DialogTitle>Reroute Shipment LTP-{shipment.id}</DialogTitle>
          <DialogDescription>
            Change the destination warehouse. The assigned driver will be notified of the address change.
          </DialogDescription>
        </DialogHeader>

        <div className="py-6 space-y-6">
          {/* Current Route Visualization */}
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-dashed text-sm">
            <div className="text-center flex-1">
                <p className="text-[10px] uppercase font-bold text-slate-400">Origin</p>
                <p className="font-semibold">{shipment.origin.city}</p>
            </div>
            <ArrowRight className="text-slate-300" />
            <div className="text-center flex-1">
                <p className="text-[10px] uppercase font-bold text-blue-400">Current Dest</p>
                <p className="font-semibold text-blue-600">{shipment.destination.city}</p>
            </div>
          </div>

          {/* New Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold flex items-center gap-1">
                <MapPin className="w-3 h-3 text-red-500" /> Select New Destination
            </label>
            <select 
              className="w-full border rounded-md p-2 bg-white text-sm"
              value={selectedWhId}
              onChange={(e) => setSelectedWhId(e.target.value)}
            >
              {warehouses.map((wh) => (
                <option key={wh.id} value={wh.id}>
                  {wh.city} — {wh.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button 
            onClick={handleReroute} 
            disabled={loading || selectedWhId === shipment.destinationId.toString()}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirm Change
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}