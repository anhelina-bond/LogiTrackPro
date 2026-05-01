USE LogiTrackDB;
GO

-- 1. View: Fleet Status Overview
CREATE OR ALTER VIEW vw_FleetStatus AS
SELECT 
    v.id,              
    v.plateNumber, 
    v.type, 
    v.status, 
    w.name AS CurrentLocation, 
    v.capacity
FROM Vehicle v
JOIN Warehouse w ON v.warehouseId = w.id;
GO

-- 2. View: Driver Assignment Details (TYPO FIXED)
CREATE OR ALTER VIEW vw_DriverAssignments AS
SELECT 
    d.id AS DriverID,
    u.firstName + ' ' + u.lastName AS DriverName, 
    s.id AS ShipmentID, 
    s.status AS ShipmentStatus, 
    w1.city AS Origin, 
    w1.address AS OriginAddress,
    w2.city AS Destination,
    w2.address AS DestinationAddress,
    s.estimatedDelivery
FROM Driver d
JOIN [User] u ON d.id = u.id
JOIN Assignment a ON d.id = a.driverId
JOIN Shipment s ON a.shipmentId = s.id
JOIN Warehouse w1 ON s.originId = w1.id
JOIN Warehouse w2 ON s.destinationId = w2.id; -- Fixed: w2.id and added semicolon
GO

-- 3. View: Warehouse Throughput
CREATE OR ALTER VIEW vw_WarehouseEfficiency AS
SELECT w.name, 
       (SELECT COUNT(*) FROM Shipment WHERE originId = w.id) AS OutgoingCount,
       (SELECT COUNT(*) FROM Shipment WHERE destinationId = w.id) AS IncomingCount
FROM Warehouse w;
GO

-- 4. View: Maintenance Alerts
CREATE OR ALTER VIEW vw_MaintenanceAlerts AS
SELECT plateNumber, type, status 
FROM Vehicle 
WHERE status = 'Maintenance';
GO

USE LogiTrackDB;
GO

CREATE OR ALTER VIEW vw_ActiveMaintenance AS
SELECT 
    v.plateNumber, 
    v.type, 
    m.description AS Issue, 
    m.scheduledDate AS ReportedAt
FROM Vehicle v
JOIN MaintenanceLog m ON v.id = m.vehicleId
WHERE v.status = 'Maintenance' AND m.completionDate IS NULL;
GO

-- 5. View: Customer Shipment Summary (FIXED: Added OR ALTER)
CREATE OR ALTER VIEW vw_CustomerSummary AS
SELECT u.firstName + ' ' + u.lastName AS CustomerName, 
       COUNT(s.id) AS TotalShipments,
       ISNULL(SUM(si.weight), 0) AS TotalWeightShipped
FROM [User] u
JOIN Shipment s ON u.id = s.id 
LEFT JOIN ShipmentItem si ON s.id = si.shipmentId
GROUP BY u.firstName, u.lastName;
GO