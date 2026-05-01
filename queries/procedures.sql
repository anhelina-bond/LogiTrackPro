USE LogiTrackDB;
GO

CREATE OR ALTER PROCEDURE sp_UpdateOverdueShipments
    @SystemUserID INT -- We pass the ID of the system/admin for the audit log
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRANSACTION;
    BEGIN TRY
        -- Set the session context so our Audit Trigger knows who is making the change
        EXEC sp_set_session_context 'user_id', @SystemUserID;

        -- Update any shipment that is past its estimated date but not yet delivered
        UPDATE Shipment
        SET status = 'Delayed'
        WHERE estimatedDelivery < GETDATE() 
          AND status IN ('Pending', 'In Transit');

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO