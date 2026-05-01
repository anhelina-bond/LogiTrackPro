"use client"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { updateStaffMember } from "@/lib/actions"
import { Loader2, Save } from "lucide-react"

export function EditStaffModal({ staff, open, setOpen }: { staff: any, open: boolean, setOpen: (o: boolean) => void }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    firstName: staff.firstName,
    lastName: staff.lastName,
    email: staff.email,
    department: staff.operator?.department || "",
    level: staff.operator?.level || "",
    licenseNumber: staff.driver?.licenseNumber || "",
    expiryDate: staff.driver?.expiryDate ? new Date(staff.driver.expiryDate).toISOString().split('T')[0] : "",
  });

  const handleSave = async () => {
    setLoading(true);
    const res = await updateStaffMember(staff.id, staff.userType, form);
    setLoading(false);
    if (res.success) {
      setOpen(false);
    } else {
      alert(res.error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit {staff.userType}: {staff.firstName}</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-2 gap-4 py-4">
          <div className="space-y-2">
            <Label>First Name</Label>
            <Input value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} />
          </div>
          <div className="space-y-2">
            <Label>Last Name</Label>
            <Input value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} />
          </div>
          <div className="col-span-2 space-y-2">
            <Label>Email</Label>
            <Input value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          </div>

          {staff.userType === "Operator" || staff.userType === "Dispetcher" || staff.userType === "Admin" ? (
            <>
              <div className="space-y-2">
                <Label>Department</Label>
                <Input value={form.department} onChange={e => setForm({...form, department: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Level</Label>
                <Input value={form.level} onChange={e => setForm({...form, level: e.target.value})} />
              </div>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <Label>License #</Label>
                <Input value={form.licenseNumber} onChange={e => setForm({...form, licenseNumber: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Expiry</Label>
                <Input type="date" value={form.expiryDate} onChange={e => setForm({...form, expiryDate: e.target.value})} />
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}