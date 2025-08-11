// // src/types/tenant.types.ts
// import { BaseEntity } from './common.types';
// import { Room } from './room.types';

// export type Gender = 'male' | 'female' | 'other';

// export interface Tenant extends BaseEntity {
//   userId?: number;
//   fullName: string;
//   idCard: string;
//   phone: string;
//   email?: string;
//   dateOfBirth?: string;
//   gender?: Gender;
//   permanentAddress?: string;
//   emergencyContact?: string;
//   emergencyPhone?: string;
//   occupation?: string;
//   workplace?: string;
//   isActive: boolean;
//   avatar?: string;
// }

// export type ContractStatus = 'active' | 'expired' | 'terminated' | 'pending';

// export interface RentalContract extends BaseEntity {
//   contractNumber: string;
//   roomId: number;
//   tenantId: number;
//   startDate: string;
//   endDate?: string;
//   monthlyRent: number;
//   depositAmount: number;
//   paymentDay: number;
//   status: ContractStatus;
//   notes?: string;
//   createdBy: number;
//   // Relations
//   room?: Room;
//   tenant?: Tenant;
// }

// src/types/tenant.types.ts
import { BaseEntity } from './common.types';
import { Room } from './room.types';

export type Gender = 'male' | 'female' | 'other';
export type ContractStatus = 'active' | 'expired' | 'terminated' | 'pending';

export interface Tenant extends BaseEntity {
  // Main fields from database
  user_id?: number;
  full_name: string;
  id_card: string;
  phone: string;
  email?: string;
  date_of_birth?: string;
  gender?: Gender;
  permanent_address?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  occupation?: string;
  workplace?: string;
  is_active: boolean;
  
  // Optional fields
  avatar?: string;
  
  // Fields from joins with rental_contracts and rooms (optional - từ API response)
  room?: Room;
  room_number?: string;
  room_id?: number;
  contract?: RentalContract;
  contract_id?: number;
  contract_status?: ContractStatus;
  checkin_date?: string;  // start_date từ rental_contracts
  checkout_date?: string; // end_date từ rental_contracts
  
  // Computed or display fields (optional)
  status?: 'active' | 'inactive' | 'blacklisted'; // For UI display
}

export interface RentalContract extends BaseEntity {
  contract_number: string;
  room_id: number;
  tenant_id: number;
  start_date: string;
  end_date?: string;
  monthly_rent: number;
  deposit_amount: number;
  payment_day: number;
  status: ContractStatus;
  notes?: string;
  created_by: number;
  
  // Relations
  room?: Room;
  tenant?: Tenant;
}

// DTO interfaces for API requests
export interface CreateTenantDto {
  full_name: string;
  id_card: string;
  phone: string;
  email?: string;
  date_of_birth?: string;
  gender?: Gender;
  permanent_address?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  occupation?: string;
  workplace?: string;
  is_active?: boolean;
}

export interface UpdateTenantDto extends Partial<CreateTenantDto> {
  // All fields optional for update
}

export interface TenantFilterParams {
  search?: string;
  is_active?: boolean;
  gender?: Gender;
  room_id?: number;
  page?: number;
  limit?: number;
}

export interface CreateContractDto {
  contract_number?: string; // Optional, can be auto-generated
  room_id: number;
  tenant_id: number;
  start_date: string;
  end_date?: string;
  monthly_rent: number;
  deposit_amount: number;
  payment_day?: number; // Default 1
  notes?: string;
}

export interface UpdateContractDto extends Partial<CreateContractDto> {
  status?: ContractStatus;
}

// Response types from API
export interface TenantWithContract extends Tenant {
  contracts?: RentalContract[];
  current_contract?: RentalContract;
  total_contracts?: number;
}

export interface TenantListResponse {
  data: Tenant[];
  pagination: {
    current: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface ContractListResponse {
  data: RentalContract[];
  pagination: {
    current: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}