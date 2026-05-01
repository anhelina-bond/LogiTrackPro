"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Trash2, PackagePlus, ArrowRight } from "lucide-react"
import { createShipmentAction } from "@/lib/actions"
import { AddWarehouseModal } from "./add-warehouse-model"

export function CreateShipmentForm({ warehouses }: { warehouses: any[] }) {
  const router = useRouter()
  
  // Shipment State
  const [originId, setOriginId] = useState("")
  const [destId, setDestinationId] = useState("")
  const [date, setDate] = useState("")
  
  // Items Manifest State
  const [items, setItems] = useState<{ description: string; weight: number }[]>([])
  
  // Temporary state for the "next" item being added
  const [tempDesc, setTempDesc] = useState("")
  const [tempWeight, setTempWeight] = useState("")

  const addItem = () => {
    if (!tempDesc || !tempWeight) return
    setItems([...items, { description: tempDesc, weight: Number(tempWeight) }])
    setTempDesc(""); setTempWeight("")
  }

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    if (!originId || !destId || !date || items.length === 0) {
      alert("Please fill all fields and add at least one item.")
      return
    }

    const res = await createShipmentAction({
      originId: Number(originId),
      destinationId: Number(destId),
      estimatedDelivery: date,
      items: items
    })

    if (res.success) {
      router.push("/shipments")
      router.refresh()
    } else {
      alert(res.error)
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* LEFT: ROUTE SETTINGS */}
      <Card>
        <CardHeader><CardTitle className="text-sm uppercase text-blue-600">1. Route & Schedule</CardTitle></CardHeader>
        <CardContent className="space-y-4">          
          {/* ORIGIN SELECTION */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold">Origin Warehouse</label>
              {/* This is the new "Top Layer" Modal link */}
              <AddWarehouseModal onCreated={(id) => setOriginId(id)} />
            </div>
            <select className="w-full border rounded-md p-2" value={originId} onChange={(e)=>setOriginId(e.target.value)}>
              <option value="">Select Origin...</option>
              {warehouses.map(w => <option key={w.id} value={w.id}>{w.city} - {w.name}</option>)}
            </select>
          </div>

          {/* DESTINATION SELECTION */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold">Destination Warehouse</label>
              <AddWarehouseModal onCreated={(id) => setDestinationId(id)} />
            </div>
            <select className="w-full border rounded-md p-2" value={destId} onChange={(e)=>setDestinationId(e.target.value)}>
              <option value="">Select Destination...</option>
              {warehouses.map(w => <option key={w.id} value={w.id}>{w.city} - {w.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold">Estimated Delivery</label>
            <Input type="date" value={date} onChange={(e)=>setDate(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      {/* RIGHT: MANIFEST (ITEMS) */}
      <Card>
        <CardHeader><CardTitle className="text-sm uppercase text-orange-600">2. Cargo Manifest</CardTitle></CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-4">
            <Input placeholder="Item description" value={tempDesc} onChange={(e)=>setTempDesc(e.target.value)} />
            <Input placeholder="kg" type="number" className="w-24" value={tempWeight} onChange={(e)=>setTempWeight(e.target.value)} />
            <Button size="icon" onClick={addItem} type="button"><Plus className="w-4 h-4"/></Button>
          </div>

          <div className="space-y-2 border-t pt-4">
            {items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center bg-slate-50 p-2 rounded text-sm">
                <span>{item.description}</span>
                <div className="flex items-center gap-3">
                  <span className="font-bold">{item.weight} kg</span>
                  <button onClick={() => removeItem(idx)} className="text-red-500 hover:text-red-700">
                    <Trash2 className="w-4 h-4"/>
                  </button>
                </div>
              </div>
            ))}
            {items.length === 0 && <p className="text-center text-xs text-muted-foreground py-4">No items added yet.</p>}
          </div>
        </CardContent>
      </Card>

      <div className="md:col-span-2">
        <Button onClick={handleSubmit} className="w-full bg-blue-700 hover:bg-blue-800 h-12">
          <PackagePlus className="mr-2 w-5 h-5"/> Create Shipment & Generate Manifest
        </Button>
      </div>
    </div>
  )
}