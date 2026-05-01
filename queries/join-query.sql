-- LEFT OUTER JOIN: All Warehouses and their vehicles (includes warehouses with NO vehicles)
SELECT w.name, v.plateNumber
FROM Warehouse w
LEFT OUTER JOIN Vehicle v ON w.id = v.warehouseId;

-- RIGHT OUTER JOIN: All Assignments and their drivers (ensures assignments are listed)
SELECT a.id AS AssignmentID, u.lastName AS DriverName
FROM Assignment a
RIGHT OUTER JOIN Driver d ON a.driverId = d.id
JOIN [User] u ON d.id = u.id;

-- FULL OUTER JOIN: Match all Origins and Destinations to find imbalances
SELECT ISNULL(w1.name, 'No Origin') AS Origin, ISNULL(w2.name, 'No Destination') AS Dest
FROM Shipment s
FULL OUTER JOIN Warehouse w1 ON s.originId = w1.id
FULL OUTER JOIN Warehouse w2 ON s.destinationId = w2.id;