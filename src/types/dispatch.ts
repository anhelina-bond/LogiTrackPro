// src/types/dispatch.ts
export type DriverStatus = 'Available' | 'On Break' | "Driving";

export interface Driver {
    id: string;
    name: string;
    currentLocation: string; // Warehouse Name or City
    status: DriverStatus;
  }
  
  export interface AvailableVehicle {
    id: string;
    plateNumber: string;
    type: string; // e.g., 'Semi-Truck', 'Van'
    currentLocation: string;
    capacity: string;
  }