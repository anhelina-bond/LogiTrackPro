// src/types/shipment.ts
export type ShipmentStatus = 'Pending' | 'In Transit' | 'Delivered' | 'Delayed';

export interface Shipment {
  id: string;
  customerName: string;
  origin: string;
  originAddress?: string;      // Added
  destination: string;
  destinationAddress?: string; // Added
  status: ShipmentStatus;
  weight: number;
  estimatedDelivery: string;
  cargoType?: string;          // Added (e.g., "Fragile", "Refrigerated")
}