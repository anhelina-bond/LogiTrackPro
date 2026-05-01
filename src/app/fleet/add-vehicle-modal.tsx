"use client"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Truck } from "lucide-react"
import { createVehicleAction } from "@/lib/actions"

export function AddVehicleModal({ warehouses }: { warehouses: any[] }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ plateNumber: "", type: "Semi-Truck", capacity: "", warehouseId: "" })

  const handleSave = async () => {
    const res = await createVehicleAction({
      ...form,
      capacity: Number(form.capacity),
      warehouseId: Number(form.warehouseId)
    })
    if (res.success) setOpen(false)
    else alert(res.error)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" /> Add Vehicle
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Register New Vehicle</DialogTitle></DialogHeader>
        <div className="space-y-4 py-4">
          <Input placeholder="Plate Number (e.g. AA 1234 BB)" onChange={e => setForm({...form, plateNumber: e.target.value})} />
          <select className="w-full border rounded-md p-2" onChange={e => setForm({...form, type: e.target.value})}>
            <option value="Semi-Truck">Semi-Truck</option>
            <option value="Box Truck">Box Truck</option>
            <option value="Van">Van</option>
          </select>
          <Input placeholder="Capacity (kg)" type="number" onChange={e => setForm({...form, capacity: e.target.value})} />
          <select className="w-full border rounded-md p-2" onChange={e => setForm({...form, warehouseId: e.target.value})}>
            <option value="">Assign to Warehouse...</option>
            {warehouses.map(w => <option key={w.id} value={w.id}>{w.city} - {w.name}</option>)}
          </select>
        </div>
        <DialogFooter><Button onClick={handleSave}>Save Vehicle</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  )
}