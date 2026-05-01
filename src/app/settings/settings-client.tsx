"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { User, ShieldCheck, Briefcase, Save, Loader2 } from "lucide-react"
import { updateSettingsAction } from "@/lib/actions"
import { PasswordForm } from "./password-form"

// Use export function (Named Export)
export function SettingsClient({ user }: { user: any }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user.firstName || "",
    lastName: user.lastName || "",
    email: user.email || "",
    department: user.operator?.department || "",
    status: user.driver?.status || "",
  });

  const handleSave = async () => {
    setLoading(true);
    const res = await updateSettingsAction(formData);
    setLoading(false);
    
    if (res.success) {
      alert("Settings updated in SQL Server.");
    } else {
      alert("Error: " + res.error);
    }
  };

  return (
    <Tabs defaultValue="profile" className="w-full">
      <TabsList className="grid w-full grid-cols-3 mb-8">
        <TabsTrigger value="profile" className="gap-2">
            <User className="w-4 h-4" /> Profile
        </TabsTrigger>
        <TabsTrigger value="professional" className="gap-2">
            <Briefcase className="w-4 h-4" /> Professional
        </TabsTrigger>
        <TabsTrigger value="security" className="gap-2">
            <ShieldCheck className="w-4 h-4" /> Security
        </TabsTrigger>
      </TabsList>

      <TabsContent value="profile">
        <Card>
          <CardHeader>
            <CardTitle>Personal Info</CardTitle>
            <CardDescription>Managed in the User Supertype table.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>First Name</Label>
                <Input value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Last Name</Label>
                <Input value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            </div>
          </CardContent>
          <CardFooter className="border-t pt-4">
            <Button onClick={handleSave} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <Save className="mr-2 h-4 w-4" /> Update Supertype
            </Button>
          </CardFooter>
        </Card>
      </TabsContent>

      <TabsContent value="professional">
        <Card>
          <CardHeader>
            <CardTitle>Role-Specific Data</CardTitle>
            <CardDescription>Managed in the {user.userType} Subtype table.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {user.userType === "Driver" ? (
              <div className="space-y-4">
                <div className="p-4 bg-slate-50 border rounded-lg">
                    <Label className="text-xs text-slate-500 uppercase font-bold">License (CDL)</Label>
                    <p className="text-lg font-mono font-bold">{user.driver?.licenseNumber}</p>
                </div>
                <div className="p-4 bg-slate-50 border rounded-lg">
                    <Label className="text-xs text-slate-500 uppercase font-bold">Expiry Date</Label>
                    <p className="font-bold">{new Date(user.driver?.expiryDate).toLocaleDateString()}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Input value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} />
                </div>
                <div className="space-y-2">
                    <Label>Access Level</Label>
                    <Input disabled value={user.operator?.level} className="bg-slate-100" />
                </div>
              </div>
            )}
          </CardContent>
          {user.userType !== "Driver" && (
            <CardFooter className="border-t pt-4">
                <Button onClick={handleSave} disabled={loading}>Update Subtype</Button>
            </CardFooter>
          )}
        </Card>
      </TabsContent>

        <TabsContent value="security">
            <Card className="border-red-100">
                <CardHeader>
                <CardTitle className="text-red-700">Security & Authentication</CardTitle>
                <CardDescription>
                    Change your password to keep your LogiTrack Pro account secure.
                </CardDescription>
                </CardHeader>
                <CardContent className="max-w-md">
                    <PasswordForm />
                </CardContent>
            </Card>
        </TabsContent>
    </Tabs>
  )
}