// src/app/staff/staff-client.tsx
"use client"
import { useState } from "react"
import { AppTable } from "@/components/app-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Edit2 } from "lucide-react"
import { EditStaffModal } from "./edit-staff-modal"

export function StaffClient({ data }: { data: any[] }) {
  const [editTarget, setEditTarget] = useState<any | null>(null);

  const columns = [
    { header: "Name", accessor: (item: any) => `${item.firstName} ${item.lastName}` },
    { header: "Email", accessor: "email" },
    { 
      header: "Role", 
      accessor: (item: any) => (
        <Badge variant={item.userType === "Operator" ? "secondary" : "outline"}>
          {item.userType}
        </Badge>
      ) 
    },
    {
      header: "Actions",
      accessor: (item: any) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setEditTarget(item)}>
                <Edit2 className="mr-2 h-3 w-3" /> Edit Info
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
  ]

  return (
    <>
      <AppTable data={data} columns={columns as any} />
      
      {editTarget && (
        <EditStaffModal 
          staff={editTarget} 
          open={!!editTarget} 
          setOpen={(open) => !open && setEditTarget(null)} 
        />
      )}
    </>
  )
}