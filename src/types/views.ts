export interface FleetStatusView {
    plateNumber: string;
    type: string;
    status: string;
    CurrentLocation: string;
    capacity: number;
  }
  
  export interface WarehouseEfficiencyView {
    name: string;
    OutgoingCount: number;
    IncomingCount: number;
  }
  
  export interface DriverAssignmentView {
    licenseNumber: string;
    DriverName: string;
    ShipmentID: number;
    ShipmentStatus: string;
    Origin: string;
    Destination: string;
  }


  export interface FleetStatusView {
    id: number; // Ensure this is here
    plateNumber: string;
    type: string;
    status: string;
    CurrentLocation: string;
    capacity: number;
  }