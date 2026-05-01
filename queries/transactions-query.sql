-- Transaction 1: Atomic Shipment Creation (Ensures items are saved with the shipment)
BEGIN TRANSACTION;
BEGIN TRY
    INSERT INTO Shipment (status, originId, destinationId, estimatedDelivery)
    VALUES ('Pending', 1, 2, GETDATE() + 7);
    
    DECLARE @NewShipID INT = SCOPE_IDENTITY();
    
    INSERT INTO ShipmentItem (shipmentId, description, weight)
    VALUES (@NewShipID, 'Industrial Parts', 500.0);
    
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    ROLLBACK TRANSACTION;
    THROW;
END CATCH;

-- Transaction 2: Secure Dispatch (Prevents race conditions using Serialized isolation)
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
BEGIN TRANSACTION;
    -- Update Vehicle and Driver Status simultaneously
    UPDATE Vehicle SET status = 'In Transit' WHERE id = 1;
    UPDATE Driver SET status = 'On Trip' WHERE id = 2;
    
    INSERT INTO Assignment (shipmentId, driverId, vehicleId, operatorId, assignedAt)
    VALUES (1, 2, 1, 1, GETDATE());
COMMIT TRANSACTION;