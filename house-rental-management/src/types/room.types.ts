// src/types/room.types.ts
import { BaseEntity } from './common.types';

export type RoomType = 'single' | 'double' | 'triple' | 'studio';
export type RoomStatus = 'available' | 'occupied' | 'maintenance' | 'reserved';

export interface Room extends BaseEntity {
  buildingId?: number;
  roomNumber: string;
  floor: number;
  area: number;
  roomType: RoomType;
  basePrice: number;
  status: RoomStatus;
  maxOccupants: number;
  currentOccupants: number;
  amenities: string[];
  description?: string;
  images?: string[];
}

export interface Building extends BaseEntity {
  name: string;
  address: string;
  description?: string;
  totalFloors: number;
  totalRooms?: number;
}
