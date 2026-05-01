-- Create Roles
CREATE ROLE DispatcherRole;
CREATE ROLE DriverRole;

-- Grant Permissions to Dispatchers (Can manage shipments but not delete users)
GRANT SELECT, INSERT, UPDATE ON Shipment TO DispatcherRole;
GRANT SELECT, INSERT, UPDATE ON Assignment TO DispatcherRole;
GRANT SELECT ON vw_FleetStatus TO DispatcherRole;

-- Grant Permissions to Drivers (Can only view their view and update shipment status)
GRANT SELECT ON vw_DriverAssignments TO DriverRole;
GRANT UPDATE (status) ON Shipment TO DriverRole;

-- Deny sensitive info
DENY SELECT ON [User] (passwordHash) TO DriverRole;