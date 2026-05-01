"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PlusCircle, Loader2 } from "lucide-react"
import { createWarehouseAction } from "@/lib/actions"

export function AddWarehouseModal({ onCreated }: { onCreated: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({ name: "", city: "", address: "" })

  const handleSubmit = async () => {
    if (!formData.name || !formData.city) return
    setLoading(true)
    const res = await createWarehouseAction(formData.name, formData.city, formData.address)
    setLoading(false)
    
    if (res.success && res.warehouse) {
      onCreated(res.warehouse.id.toString()) // Auto-select the new warehouse
      setOpen(false)
      setFormData({ name: "", city: "", address: "" })
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="link" size="sm" className="h-0 p-0 text-blue-600 font-bold">
          <PlusCircle className="w-3 h-3 mr-1" /> Add New Warehouse
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Register New Warehouse</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Input placeholder="Warehouse Name (e.g. Kyiv Hub B)" value={formData.name} 
                 onChange={e => setFormData({...formData, name: e.target.value})} />
          <Input placeholder="City" value={formData.city} 
                 onChange={e => setFormData({...formData, city: e.target.value})} />
          <Input placeholder="Full Address" value={formData.address} 
                 onChange={e => setFormData({...formData, address: e.target.value})} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : "Save Warehouse"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}