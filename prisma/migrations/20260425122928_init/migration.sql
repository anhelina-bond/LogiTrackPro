BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[User] (
    [id] INT NOT NULL IDENTITY(1,1),
    [email] NVARCHAR(1000) NOT NULL,
    [passwordHash] NVARCHAR(1000) NOT NULL,
    [firstName] NVARCHAR(1000) NOT NULL,
    [lastName] NVARCHAR(1000) NOT NULL,
    [userType] NVARCHAR(1000) NOT NULL,
    CONSTRAINT [User_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [User_email_key] UNIQUE NONCLUSTERED ([email])
);

-- CreateTable
CREATE TABLE [dbo].[Operator] (
    [id] INT NOT NULL,
    [department] NVARCHAR(1000) NOT NULL,
    [level] NVARCHAR(1000) NOT NULL,
    CONSTRAINT [Operator_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Driver] (
    [id] INT NOT NULL,
    [licenseNumber] NVARCHAR(1000) NOT NULL,
    [expiryDate] DATETIME2 NOT NULL,
    [status] NVARCHAR(1000) NOT NULL,
    CONSTRAINT [Driver_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Driver_licenseNumber_key] UNIQUE NONCLUSTERED ([licenseNumber])
);

-- CreateTable
CREATE TABLE [dbo].[Warehouse] (
    [id] INT NOT NULL IDENTITY(1,1),
    [name] NVARCHAR(1000) NOT NULL,
    [city] NVARCHAR(1000) NOT NULL,
    [address] NVARCHAR(1000) NOT NULL,
    CONSTRAINT [Warehouse_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Vehicle] (
    [id] INT NOT NULL IDENTITY(1,1),
    [plateNumber] NVARCHAR(1000) NOT NULL,
    [type] NVARCHAR(1000) NOT NULL,
    [capacity] FLOAT(53) NOT NULL,
    [status] NVARCHAR(1000) NOT NULL,
    [warehouseId] INT NOT NULL,
    CONSTRAINT [Vehicle_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Vehicle_plateNumber_key] UNIQUE NONCLUSTERED ([plateNumber])
);

-- CreateTable
CREATE TABLE [dbo].[Shipment] (
    [id] INT NOT NULL IDENTITY(1,1),
    [status] NVARCHAR(1000) NOT NULL CONSTRAINT [Shipment_status_df] DEFAULT 'Pending',
    [originId] INT NOT NULL,
    [destinationId] INT NOT NULL,
    [estimatedDelivery] DATETIME2 NOT NULL,
    CONSTRAINT [Shipment_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[ShipmentItem] (
    [id] INT NOT NULL IDENTITY(1,1),
    [shipmentId] INT NOT NULL,
    [description] NVARCHAR(1000) NOT NULL,
    [weight] FLOAT(53) NOT NULL,
    CONSTRAINT [ShipmentItem_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Assignment] (
    [id] INT NOT NULL IDENTITY(1,1),
    [shipmentId] INT NOT NULL,
    [driverId] INT NOT NULL,
    [vehicleId] INT NOT NULL,
    [operatorId] INT NOT NULL,
    [assignedAt] DATETIME2 NOT NULL CONSTRAINT [Assignment_assignedAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [Assignment_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[StatusLog] (
    [id] INT NOT NULL IDENTITY(1,1),
    [shipmentId] INT NOT NULL,
    [userId] INT NOT NULL,
    [oldStatus] NVARCHAR(1000) NOT NULL,
    [newStatus] NVARCHAR(1000) NOT NULL,
    [timestamp] DATETIME2 NOT NULL CONSTRAINT [StatusLog_timestamp_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [StatusLog_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- AddForeignKey
ALTER TABLE [dbo].[Operator] ADD CONSTRAINT [Operator_id_fkey] FOREIGN KEY ([id]) REFERENCES [dbo].[User]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Driver] ADD CONSTRAINT [Driver_id_fkey] FOREIGN KEY ([id]) REFERENCES [dbo].[User]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Vehicle] ADD CONSTRAINT [Vehicle_warehouseId_fkey] FOREIGN KEY ([warehouseId]) REFERENCES [dbo].[Warehouse]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Shipment] ADD CONSTRAINT [Shipment_originId_fkey] FOREIGN KEY ([originId]) REFERENCES [dbo].[Warehouse]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Shipment] ADD CONSTRAINT [Shipment_destinationId_fkey] FOREIGN KEY ([destinationId]) REFERENCES [dbo].[Warehouse]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[ShipmentItem] ADD CONSTRAINT [ShipmentItem_shipmentId_fkey] FOREIGN KEY ([shipmentId]) REFERENCES [dbo].[Shipment]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Assignment] ADD CONSTRAINT [Assignment_shipmentId_fkey] FOREIGN KEY ([shipmentId]) REFERENCES [dbo].[Shipment]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Assignment] ADD CONSTRAINT [Assignment_driverId_fkey] FOREIGN KEY ([driverId]) REFERENCES [dbo].[Driver]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Assignment] ADD CONSTRAINT [Assignment_vehicleId_fkey] FOREIGN KEY ([vehicleId]) REFERENCES [dbo].[Vehicle]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Assignment] ADD CONSTRAINT [Assignment_operatorId_fkey] FOREIGN KEY ([operatorId]) REFERENCES [dbo].[Operator]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[StatusLog] ADD CONSTRAINT [StatusLog_shipmentId_fkey] FOREIGN KEY ([shipmentId]) REFERENCES [dbo].[Shipment]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[StatusLog] ADD CONSTRAINT [StatusLog_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
