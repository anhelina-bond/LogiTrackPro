"use client"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { UserPlus } from "lucide-react"
import { createStaffAction } from "@/lib/actions"

export function AddStaffModal() {
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<"Operator" | "Driver">("Operator")
  const [form, setForm] = useState<any>({ firstName: "", lastName: "", email: "", password: "" })

  const handleSave = async () => {
    const res = await createStaffAction({ ...form, userType: type })
    if (res.success) setOpen(false)
    else alert(res.error)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-green-600 hover:bg-green-700">
          <UserPlus className="w-4 h-4 mr-2" /> Add Staff Member
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Register New {type}</DialogTitle></DialogHeader>
        
        {/* Role Switcher */}
        <div className="flex gap-2 p-1 bg-slate-100 rounded-lg mb-4">
          <Button variant={type === "Operator" ? "default" : "ghost"} className="flex-1" onClick={() => setType("Operator")}>Operator</Button>
          <Button variant={type === "Driver" ? "default" : "ghost"} className="flex-1" onClick={() => setType("Driver")}>Driver</Button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input placeholder="First Name" onChange={e => setForm({...form, firstName: e.target.value})} />
          <Input placeholder="Last Name" onChange={e => setForm({...form, lastName: e.target.value})} />
        </div>
        <Input placeholder="Email" type="email" onChange={e => setForm({...form, email: e.target.value})} />
        <Input placeholder="Password" type="password" onChange={e => setForm({...form, password: e.target.value})} />

        {/* Dynamic Fields */}
        {type === "Operator" ? (
          <div className="space-y-4 border-t pt-4">
            <Input placeholder="Department (e.g. Dispatch, HR)" onChange={e => setForm({...form, department: e.target.value})} />
            <Input placeholder="Level (e.g. Junior, Senior)" onChange={e => setForm({...form, level: e.target.value})} />
          </div>
        ) : (
          <div className="space-y-4 border-t pt-4">
            <Input placeholder="License Number (CDL)" onChange={e => setForm({...form, licenseNumber: e.target.value})} />
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500">License Expiry</label>
              <Input type="date" onChange={e => setForm({...form, expiryDate: e.target.value})} />
            </div>
          </div>
        )}

        <DialogFooter><Button onClick={handleSave} className="w-full">Create Account</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  )
}