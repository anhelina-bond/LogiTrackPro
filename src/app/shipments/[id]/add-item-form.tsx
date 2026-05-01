"use client"
import { useState } from "react"
import { addItemToShipment } from "@/lib/actions"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export default function AddItemForm({ shipmentId }: { shipmentId: number }) {
  const [desc, setDesc] = useState("")
  const [weight, setWeight] = useState("")

  async function handleSubmit() {
    const res = await addItemToShipment(shipmentId, desc, Number(weight))
    if (!res.success) {
      alert(res.error) // This will show "SAFETY ALERT: Vehicle capacity exceeded!"
    } else {
      setDesc(""); setWeight("");
    }
  }

  return (
    <div className="space-y-4">
      <Input placeholder="Description (e.g. Spare Parts)" value={desc} onChange={(e)=>setDesc(e.target.value)} />
      <Input placeholder="Weight (kg)" type="number" value={weight} onChange={(e)=>setWeight(e.target.value)} />
      <Button onClick={handleSubmit} className="w-full">Add to Manifest</Button>
    </div>
  )
}