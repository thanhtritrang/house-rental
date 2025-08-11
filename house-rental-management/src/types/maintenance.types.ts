// src/types/maintenance.types.ts
import { BaseEntity } from './common.types';

export type MaintenancePriority = 'low' | 'medium' | 'high' | 'urgent';
export type MaintenanceStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export interface MaintenanceRequest extends BaseEntity {
  roomId: number;
  tenantId?: number;
  title: string;
  description: string;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  cost?: number;
  completedDate?: string;
  assignedTo?: string;
  createdBy: number;
  images?: string[];
}