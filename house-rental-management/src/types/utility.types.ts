// src/types/utility.types.ts
import { BaseEntity } from './common.types';

export type UtilityType = 'electricity' | 'water' | 'internet' | 'parking' | 'cleaning' | 'other';

export interface UtilitySetting extends BaseEntity {
  utilityType: UtilityType;
  unit: string;
  pricePerUnit: number;
  isActive: boolean;
  effectiveDate: string;
  description?: string;
}

export interface UtilityReading extends BaseEntity {
  roomId: number;
  utilityType: 'electricity' | 'water';
  readingDate: string;
  previousReading: number;
  currentReading: number;
  usageAmount: number;
  unitPrice: number;
  totalAmount: number;
  notes?: string;
  recordedBy: number;
}

export interface CreateUtilityReadingDto {
  roomId: number;
  utilityType: 'electricity' | 'water';
  readingDate: string;
  currentReading: number;
  notes?: string;
}