// src/types/statistics.types.ts
export interface DashboardStatistics {
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  maintenanceRooms: number;
  totalTenants: number;
  monthlyRevenue: number;
  pendingPayments: number;
  pendingAmount: number;
  maintenanceRequests: number;
  expiringContracts: number;
  occupancyRate: number;
  revenueGrowth: number;
}

export interface MonthlyRevenue {
  month: string;
  year: number;
  totalRevenue: number;
  paidAmount: number;
  pendingAmount: number;
  roomRevenue: number;
  utilityRevenue: number;
}

export interface RoomOccupancyStats {
  month: string;
  year: number;
  totalRooms: number;
  occupiedRooms: number;
  occupancyRate: number;
}

export interface ExpenseReport {
  categoryId: number;
  categoryName: string;
  totalAmount: number;
  percentage: number;
  transactions: number;
}