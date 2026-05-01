"use server"
import { db } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { FleetStatusView, WarehouseEfficiencyView, DriverAssignmentView } from "@/types/views"
import { auth } from "@/auth";
import bcrypt from "bcryptjs";

// 1. Fetch Fleet Status from View
export async function getFleetStatus() {
  return await db.$queryRaw<FleetStatusView[]>`SELECT * FROM vw_FleetStatus`;
}

// 2. Fetch Warehouse stats for the Dashboard Charts
export async function getWarehouseStats() {
  return await db.$queryRaw<WarehouseEfficiencyView[]>`SELECT * FROM vw_WarehouseEfficiency`;
}

// 3. Fetch specific tasks for the Logged-in Driver
export async function getDriverTasks(driverId: number) {
  return await db.$queryRaw<DriverAssignmentView[]>`
    SELECT * FROM vw_DriverAssignments 
    WHERE ShipmentStatus != 'Delivered'
  `;
}


export async function createAssignment(shipmentId: any, driverId: any, vehicleId: any, operatorId: any) {
  const sId = Number(shipmentId);
  const dId = Number(driverId);
  const vId = Number(vehicleId);
  const oId = Number(operatorId);

  try {
    await db.$transaction(async (tx) => {
      // 1. Tell SQL Server who is doing this for the Audit Log
      await tx.$executeRaw`EXEC sp_set_session_context 'user_id', ${oId}`;

      // 2. IMPORTANT: Delete any existing assignments for this shipment (The "Rescue" Logic)
      // This frees the previous driver/truck (who are already marked broken)
      await tx.$executeRaw`DELETE FROM Assignment WHERE shipmentId = ${sId}`;

      // 3. Insert the NEW Assignment
      await tx.$executeRaw`
        INSERT INTO Assignment (shipmentId, driverId, vehicleId, operatorId, assignedAt)
        VALUES (${sId}, ${dId}, ${vId}, ${oId}, GETDATE())
      `;

      // 4. Set status back to 'In Transit'
      await tx.$executeRaw`
        UPDATE Shipment SET status = 'In Transit' WHERE id = ${sId}
      `;
    });

    revalidatePath("/dispatch");
    revalidatePath("/shipments");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}


export async function addItemToShipment(shipmentId: number, description: string, weight: number) {
  const session = await auth();
  const oId = Number(session?.user?.id);

  try {
    await db.$executeRaw`
      INSERT INTO ShipmentItem (shipmentId, description, weight)
      VALUES (${Number(shipmentId)}, ${description}, ${Number(weight)})
    `;
    revalidatePath(`/shipments/${shipmentId}`);
    return { success: true };
  } catch (error: any) {
    if (error.message.includes("exceeds vehicle capacity")) {
      return { success: false, error: "SAFETY ALERT: Vehicle capacity exceeded!" };
    }
    return { success: false, error: "Failed to add item." };
  }
}

// 2. Update Status (Triggers trg_ShipmentStatusAudit and trg_OnDelivery_Cleanup)
export async function updateShipmentStatus(shipmentId: number, newStatus: string) {
  const session = await auth();
  const oId = Number(session?.user?.id);

  try {
    await db.$transaction(async (tx) => {
      await tx.$executeRaw`EXEC sp_set_session_context 'user_id', ${oId}`;
      await tx.$executeRaw`
        UPDATE Shipment SET status = ${newStatus} WHERE id = ${Number(shipmentId)}
      `;
    });
    revalidatePath("/shipments");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export type CreateShipmentInput = {
  originId: number
  destinationId: number
  estimatedDelivery: string
  items: { description: string; weight: number }[]
}

export async function createShipmentAction(data: CreateShipmentInput) {
  try {
    // ATOMIC TRANSACTION: Requirement fulfilled
    const newShipment = await db.$transaction(async (tx) => {
      // 1. Create the Shipment Master Record
      const shipment = await tx.shipment.create({
        data: {
          originId: data.originId,
          destinationId: data.destinationId,
          estimatedDelivery: new Date(data.estimatedDelivery),
          status: "Pending",
          // 2. Create all Items linked to this shipment automatically
          items: {
            create: data.items.map(item => ({
              description: item.description,
              weight: item.weight
            }))
          }
        }
      })
      return shipment
    })

    revalidatePath("/shipments")
    return { success: true, id: newShipment.id }
  } catch (error: any) {
    console.error("Transaction Error:", error)
    return { success: false, error: "Failed to create shipment. check database constraints." }
  }
}


export async function createWarehouseAction(name: string, city: string, address: string) {
  try {
    const newWarehouse = await db.warehouse.create({
      data: { name, city, address }
    });
    // Revalidate so the dropdown list updates immediately
    revalidatePath("/shipments/create");
    return { success: true, warehouse: newWarehouse };
  } catch (error) {
    return { success: false, error: "Failed to create warehouse." };
  }
}

export async function syncOverdueShipments() {
  const session = await auth();
  const userId = Number(session?.user?.id) || 13; // Fallback to Admin if no session

  try {
    // Calling the Stored Procedure we just created
    await db.$executeRaw`EXEC sp_UpdateOverdueShipments @SystemUserID = ${userId}`;
    return { success: true };
  } catch (error) {
    console.error("Auto-Delay Sync Failed:", error);
    return { success: false };
  }
}



// --- ADD VEHICLE ACTION ---
export async function createVehicleAction(data: {
  plateNumber: string;
  type: string;
  capacity: number;
  warehouseId: number;
}) {
  try {
    await db.vehicle.create({
      data: {
        plateNumber: data.plateNumber,
        type: data.type,
        capacity: data.capacity,
        status: "Available",
        warehouseId: data.warehouseId,
      },
    });
    revalidatePath("/fleet");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Plate number must be unique." };
  }
}

// --- ADD STAFF ACTION (Atomic Transaction for Inheritance) ---
export async function createStaffAction(data: any) {
  const hashedPassword = await bcrypt.hash(data.password, 10);

  try {
    return await db.$transaction(async (tx) => {
      // 1. Create the Supertype (User)
      const user = await tx.user.create({
        data: {
          email: data.email,
          passwordHash: hashedPassword,
          firstName: data.firstName,
          lastName: data.lastName,
          userType: data.userType, // 'Operator' or 'Driver'
        },
      });

      // 2. Create the Subtype
      if (data.userType === "Operator") {
        await tx.operator.create({
          data: {
            id: user.id,
            department: data.department,
            level: data.level,
          },
        });
      } else if (data.userType === "Driver") {
        await tx.driver.create({
          data: {
            id: user.id,
            licenseNumber: data.licenseNumber,
            expiryDate: new Date(data.expiryDate),
            status: "Available",
          },
        });
      }

      revalidatePath("/staff");
      return { success: true, error: null }; 
    });
  } catch (error: any) {
    console.error(error);
    return { success: false, error: "Email or License Number already exists." };
  }
}


// 1. Define the interface matching the View columns
export interface DriverTask {
  DriverID: number;
  DriverName: string;
  ShipmentID: number;
  ShipmentStatus: string;
  Origin: string;
  OriginAddress: string;
  Destination: string;
  DestinationAddress: string;
  estimatedDelivery: Date;
}

// 2. The Server Action
export async function getMyTasks(driverId: number) {
  try {
    // We query the VIEW and filter by the ID of the logged-in driver
    const tasks = await db.$queryRaw<DriverTask[]>`
      SELECT * FROM vw_DriverAssignments 
      WHERE DriverID = ${driverId} 
      AND ShipmentStatus != 'Delivered'
    `;
    return tasks;
  } catch (error) {
    console.error("Failed to fetch view:", error);
    return [];
  }
}


export async function rerouteShipment(shipmentId: number, newDestinationId: number) {
  try {
    // Standard T-SQL Update
    await db.$executeRaw`
      UPDATE Shipment 
      SET destinationId = ${Number(newDestinationId)} 
      WHERE id = ${Number(shipmentId)}
    `;

    // Revalidate paths to update the UI
    revalidatePath("/shipments");
    revalidatePath(`/shipments/${shipmentId}`);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Database failed to update destination." };
  }
}

// Scale Down (Delete Item)
export async function deleteShipmentItem(itemId: number, shipmentId: number) {
  try {
    await db.$executeRaw`
      DELETE FROM ShipmentItem WHERE id = ${Number(itemId)}
    `;
    // Revalidate the specific shipment page to update the weight and list
    revalidatePath(`/shipments/${shipmentId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to remove item." };
  }
}

// Cancel Shipment (Atomic Cleanup)
export async function cancelShipment(shipmentId: number) {
  try {
    await db.$transaction(async (tx) => {
      // Step A: Remove active assignments so the truck/driver are freed
      // This bypasses FK issues because we handle it in order
      await tx.$executeRaw`
        DELETE FROM Assignment WHERE shipmentId = ${Number(shipmentId)}
      `;

      // Step B: Update status to 'Cancelled'
      // This will trigger trg_ShipmentStatusAudit for history
      await tx.$executeRaw`
        UPDATE Shipment SET status = 'Cancelled' WHERE id = ${Number(shipmentId)}
      `;
    });

    revalidatePath("/shipments");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Cancellation failed." };
  }
}


export async function updateDriverShiftStatus(driverId: number, newStatus: 'Available' | 'Resting') {
  try {
    await db.$executeRaw`
      UPDATE Driver SET status = ${newStatus} WHERE id = ${Number(driverId)}
    `;
    revalidatePath("/driver-tasks");
    revalidatePath("/dispatch"); // Important: Dispatcher needs to see the change
    return { success: true };
  } catch (e) {
    return { success: false };
  }
}

// 1. Start Trip (Safety Check)
export async function startShipmentTrip(shipmentId: number, driverId: number) {
  try {
    await db.$transaction(async (tx) => {
      // Set context for audit trigger
      await tx.$executeRaw`EXEC sp_set_session_context 'user_id', ${driverId}`;
      
      // Update Shipment to 'In Transit'
      await tx.$executeRaw`UPDATE Shipment SET status = 'In Transit' WHERE id = ${shipmentId}`;
      
      // Update Driver to 'On Trip'
      await tx.$executeRaw`UPDATE Driver SET status = 'On Trip' WHERE id = ${driverId}`;
    });
    revalidatePath("/driver-tasks");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Database error starting trip." };
  }
}

// 2. Report Breakdown (Maintenance Requirement)
export async function reportBreakdown(vehicleId: number, description: string) {
  try {
    await db.$transaction(async (tx) => {
      // 1. Log the maintenance issue
      await tx.$executeRaw`
        INSERT INTO MaintenanceLog (vehicleId, description, scheduledDate, cost) 
        VALUES (${Number(vehicleId)}, ${description}, GETDATE(), 0)
      `;
      
      // 2. Take vehicle out of service
      await tx.$executeRaw`
        UPDATE Vehicle SET status = 'Maintenance' WHERE id = ${Number(vehicleId)}
      `;

      // 3. Find the active shipment linked to this vehicle and mark as DELAYED
      // We look for an assignment where the shipment is NOT delivered or cancelled
      await tx.$executeRaw`
        UPDATE Shipment
        SET status = 'Delayed'
        FROM Shipment s
        JOIN Assignment a ON s.id = a.shipmentId
        WHERE a.vehicleId = ${Number(vehicleId)} 
          AND s.status NOT IN ('Delivered', 'Cancelled')
      `;
    });

    revalidatePath("/driver-tasks");
    revalidatePath("/shipments");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to process breakdown." };
  }
}

// 3. Toggle Duty Status
export async function toggleShiftStatus(driverId: number, currentStatus: string) {
  const newStatus = currentStatus === "Available" ? "Resting" : "Available";
  await db.$executeRaw`UPDATE Driver SET status = ${newStatus} WHERE id = ${driverId}`;
  revalidatePath("/driver-tasks");
  revalidatePath("/dispatch");
}

export async function updateSettingsAction(formData: any) {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Unauthorized" };

  const userId = Number(session.user.id);
  const role = (session.user as any).role;

  try {
    await db.$transaction(async (tx) => {
      // 1. Update Supertype (User Table)
      await tx.user.update({
        where: { id: userId },
        data: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
        }
      });

      // 2. Update Subtype based on Role
      if (role === "Operator" || role === "Admin") {
        await tx.operator.update({
          where: { id: userId },
          data: { department: formData.department }
        });
      } else if (role === "Driver") {
        // Usually drivers can't change their own license info, 
        // but they might update phone or status. 
        // We'll just update the status here for the demo.
        await tx.driver.update({
          where: { id: userId },
          data: { status: formData.status }
        });
      }
    });

    revalidatePath("/settings");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Database update failed." };
  }
}


export async function updatePasswordAction(data: any) {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Unauthorized" };

  const userId = Number(session.user.id);
  const { currentPassword, newPassword, confirmPassword } = data;

  // 1. Basic Validation
  if (newPassword !== confirmPassword) {
    return { success: false, error: "New passwords do not match." };
  }

  if (newPassword.length < 6) {
    return { success: false, error: "Password must be at least 6 characters." };
  }

  try {
    // 2. Fetch user from DB to get the current hash
    const user = await db.user.findUnique({ where: { id: userId } });
    if (!user) return { success: false, error: "User not found." };

    // 3. Verify Current Password
    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return { success: false, error: "Current password is incorrect." };
    }

    // 4. Hash New Password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // 5. Update SQL Server
    await db.user.update({
      where: { id: userId },
      data: { passwordHash: hashedNewPassword }
    });

    return { success: true, error: null };
  } catch (error) {
    return { success: false, error: "Database error during password reset." };
  }
}


export async function updateStaffMember(userId: number, userType: string, data: any) {
  try {
    await db.$transaction(async (tx) => {
      // 1. Update the Supertype (Shared Info)
      await tx.user.update({
        where: { id: userId },
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
        }
      });

      // 2. Update the Subtype (Specific Info)
      if (userType === "Operator") {
        await tx.operator.update({
          where: { id: userId },
          data: {
            department: data.department,
            level: data.level,
          }
        });
      } else if (userType === "Driver") {
        await tx.driver.update({
          where: { id: userId },
          data: {
            licenseNumber: data.licenseNumber,
            expiryDate: new Date(data.expiryDate),
          }
        });
      }
    });

    revalidatePath("/staff");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Update failed. Check for duplicate Email or License." };
  }
}


export async function resolveMaintenanceAction(vehicleId: number, cost: number) {
  try {
    await db.$transaction(async (tx) => {
      // 1. Close the open log entry (Required for Maintenance Log logic)
      await tx.$executeRaw`
        UPDATE MaintenanceLog 
        SET completionDate = GETDATE(), cost = ${Number(cost)}
        WHERE vehicleId = ${Number(vehicleId)} AND completionDate IS NULL
      `;

      // 2. Return vehicle to Available status
      await tx.$executeRaw`
        UPDATE Vehicle SET status = 'Available' WHERE id = ${Number(vehicleId)}
      `;
    });

    revalidatePath("/fleet");
    revalidatePath("/dispatch");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Database error resolving maintenance." };
  }
}