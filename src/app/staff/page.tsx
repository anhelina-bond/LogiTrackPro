import { db } from "@/lib/db"
import { StaffClient } from "./staff-client"
import { AddStaffModal } from "./add-staff-modal";

export default async function StaffPage() {
  const staff = await db.user.findMany({ include: { driver: true, operator: true } });

  return (
    <div className="p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Staff & Drivers</h1>
        <AddStaffModal />
      </div>
      <StaffClient data={staff} />
    </div>
  )
}