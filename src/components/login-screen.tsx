"use client"
import { useAuth, UserRole } from "@/context/auth-context"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ShieldCheck, Headphones, Truck } from "lucide-react"

export function LoginScreen() {
  const { setRole } = useAuth();
  const roles: { title: UserRole; icon: any; color: string }[] = [
    { title: "Admin", icon: ShieldCheck, color: "text-red-600" },
    { title: "Dispatcher", icon: Headphones, color: "text-blue-600" },
    { title: "Driver", icon: Truck, color: "text-green-600" },
  ]

  return (
    <div className="flex h-screen w-full items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-3xl text-center">
        <h1 className="text-4xl font-bold mb-8">LogiTrack Pro Portal</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((r) => (
            <Card 
              key={r.title} 
              className="hover:shadow-lg transition-all cursor-pointer border-2 hover:border-primary"
              onClick={() => setRole(r.title)}
            >
              <CardHeader>
                <r.icon className={`mx-auto h-12 w-12 mb-2 ${r.color}`} />
                <CardTitle>{r.title}</CardTitle>
                <CardDescription>Enter system as {r.title}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}