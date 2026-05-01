USE LogiTrackDB;
GO

-- 1. Trigger: Auto-Update Driver Status
CREATE OR ALTER TRIGGER trg_OnAssignment_UpdateDriver
ON Assignment AFTER INSERT AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Driver SET status = 'On Trip'
    FROM Driver INNER JOIN inserted ON Driver.id = inserted.driverId;
END;
GO

-- 2. Trigger: Shipment Audit Trail (DYNAMIC VERSION)
CREATE OR ALTER TRIGGER trg_ShipmentStatusAudit
ON Shipment AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF UPDATE(status)
    BEGIN
        DECLARE @CurrentUserID INT = CAST(SESSION_CONTEXT(N'user_id') AS INT);

        -- We join inserted and deleted to find all changed rows
        INSERT INTO StatusLog (shipmentId, oldStatus, newStatus, timestamp, userId)
        SELECT i.id, d.status, i.status, GETDATE(), ISNULL(@CurrentUserID, 13)
        FROM inserted i 
        JOIN deleted d ON i.id = d.id
        WHERE i.status <> d.status; -- Only log if the status actually changed
    END
END;
GO

-- 2. FIX: Auto-Relocate Cleanup (Multi-row safe)
CREATE OR ALTER TRIGGER trg_OnDelivery_Cleanup
ON Shipment AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    
    -- Check if ANY of the updated rows were set to 'Delivered'
    IF EXISTS (SELECT 1 FROM inserted WHERE status = 'Delivered')
    BEGIN
        -- Update all Vehicles linked to any shipment that was just delivered
        UPDATE Vehicle 
        SET warehouseId = i.destinationId, status = 'Available'
        FROM Vehicle v 
        JOIN Assignment a ON v.id = a.vehicleId
        JOIN inserted i ON a.shipmentId = i.id
        WHERE i.status = 'Delivered';

        -- Update all Drivers linked to any shipment that was just delivered
        UPDATE Driver 
        SET status = 'Available'
        FROM Driver d 
        JOIN Assignment a ON d.id = a.driverId
        JOIN inserted i ON a.shipmentId = i.id
        WHERE i.status = 'Delivered';
    END
END;
GO

-- 4. Trigger: Maintenance Protection (FIXED WITH "OR ALTER")
CREATE OR ALTER TRIGGER trg_PreventMaintenanceAssignment
ON Assignment
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (
        SELECT 1 
        FROM Vehicle v 
        INNER JOIN inserted i ON v.id = i.vehicleId 
        WHERE v.status = 'Maintenance'
    )
    BEGIN
        RAISERROR('Cannot assign a vehicle that is currently in Maintenance.', 16, 1);
        ROLLBACK TRANSACTION;
    END
END;
GO

-- 5. Trigger: Cargo Weight Validation
CREATE OR ALTER TRIGGER trg_ValidateVehicleCapacity
ON ShipmentItem 
AFTER INSERT, UPDATE -- Added UPDATE for extra safety
AS
BEGIN
    SET NOCOUNT ON;

    -- We check if any vehicle assigned to the shipments in 'inserted' is now overloaded
    IF EXISTS (
        SELECT 1 
        FROM Vehicle v
        JOIN Assignment a ON v.id = a.vehicleId
        JOIN inserted i ON a.shipmentId = i.shipmentId -- FIXED: Match shipmentId, not id
        WHERE (
            SELECT SUM(weight) 
            FROM ShipmentItem 
            WHERE shipmentId = i.shipmentId
        ) > v.capacity
    )
    BEGIN
        -- Error message for the user
        RAISERROR('SAFETY VIOLATION: Total cargo weight exceeds vehicle capacity!', 16, 1);
        
        -- Rollback prevents the data from ever being saved
        ROLLBACK TRANSACTION;
    END
END;
GO

CREATE OR ALTER TRIGGER trg_OnBreakdown_DelayShipment
ON Vehicle
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Only fire if the status changed to 'Maintenance'
    IF EXISTS (SELECT 1 FROM inserted i JOIN deleted d ON i.id = d.id 
               WHERE i.status = 'Maintenance' AND d.status <> 'Maintenance')
    BEGIN
        -- Automatically mark associated shipments as 'Delayed'
        UPDATE Shipment
        SET status = 'Delayed'
        FROM Shipment s
        JOIN Assignment a ON s.id = a.shipmentId
        JOIN inserted i ON a.vehicleId = i.id
        WHERE s.status NOT IN ('Delivered', 'Cancelled');
        
        -- Optional: Logic to notify dispatcher could be triggered here
    END
END;
GO