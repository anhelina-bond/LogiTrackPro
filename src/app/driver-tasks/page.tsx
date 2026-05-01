import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getMyTasks } from "@/lib/actions";
import { DriverTasksClient } from "./tasks-client";
import { redirect } from "next/navigation";

export default async function DriverTasksPage() {
  const session = await auth();
  const user = session?.user as any;

  if (user?.role !== "Driver") redirect("/dashboard");

  const driverId = Number(user.id);
  
  // Fetch Driver details for status and vehicle info
  const driverData = await db.driver.findUnique({
    where: { id: driverId },
    include: { 
        assignments: { 
            where: { shipment: { status: { not: 'Delivered' } } },
            include: { vehicle: true } 
        } 
    }
  });

  const tasks = await getMyTasks(driverId);
  const currentVehicle = driverData?.assignments[0]?.vehicle || null;

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <DriverTasksClient 
        initialTasks={tasks} 
        driverId={driverId}
        currentStatus={driverData?.status || "Resting"}
        vehicle={currentVehicle}
      />
    </div>
  );
}