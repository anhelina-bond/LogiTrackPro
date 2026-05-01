"use client"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Loader2, KeyRound } from "lucide-react"
import { updatePasswordAction } from "@/lib/actions"

export function PasswordForm() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await updatePasswordAction(form);
    setLoading(false);

    if (res.success) {
      alert("Password updated successfully!");
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } else {
      alert(res.error);
    }
  };

  return (
    <form onSubmit={handleReset} className="space-y-4">
      <div className="space-y-2">
        <Label>Current Password</Label>
        <Input 
          type="password" 
          value={form.currentPassword} 
          onChange={e => setForm({...form, currentPassword: e.target.value})} 
          required 
        />
      </div>
      <div className="space-y-2">
        <Label>New Password</Label>
        <Input 
          type="password" 
          value={form.newPassword} 
          onChange={e => setForm({...form, newPassword: e.target.value})} 
          required 
        />
      </div>
      <div className="space-y-2">
        <Label>Confirm New Password</Label>
        <Input 
          type="password" 
          value={form.confirmPassword} 
          onChange={e => setForm({...form, confirmPassword: e.target.value})} 
          required 
        />
      </div>
      <Button type="submit" className="w-full bg-red-600 hover:bg-red-700" disabled={loading}>
        {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <KeyRound className="w-4 h-4 mr-2" />}
        Update Password
      </Button>
    </form>
  )
}