export type ShipmentStatus = 'Pending' | 'In Transit' | 'Delivered' | 'Delayed';

export interface Shipment {
  id: string;
  customerName: string;
  origin: string;
  destination: string;
  status: ShipmentStatus;
  weight: number;
  estimatedDelivery: string;
}