// // src/types/invoice.types.ts
// import { BaseEntity } from './common.types';
// import { Room } from './room.types';
// import { Tenant } from './tenant.types';

// export type InvoiceStatus = 'pending' | 'paid' | 'partial' | 'overdue' | 'cancelled';

// export interface Invoice extends BaseEntity {
//   invoiceNumber: string;
//   contractId: number;
//   roomId: number;
//   tenantId: number;
//   invoiceDate: string;
//   dueDate: string;
//   month: number;
//   year: number;
//   roomCharge: number;
//   electricityCharge: number;
//   waterCharge: number;
//   internetCharge: number;
//   parkingCharge: number;
//   cleaningCharge: number;
//   otherCharges: number;
//   otherChargesDescription?: string;
//   lateFee: number;
//   discount: number;
//   totalAmount: number;
//   status: InvoiceStatus;
//   notes?: string;
//   createdBy: number;
//   // Relations
//   room?: Room;
//   tenant?: Tenant;
// }

// export interface CreateInvoiceDto {
//   contractId: number;
//   month: number;
//   year: number;
//   electricityReading?: number;
//   waterReading?: number;
//   otherCharges?: number;
//   otherChargesDescription?: string;
//   discount?: number;
//   notes?: string;
// }


// src/types/invoice.types.ts
import { BaseEntity } from './common.types';
import { Room } from './room.types';
import { Tenant, RentalContract } from './tenant.types';

export type InvoiceStatus = 'pending' | 'paid' | 'partial' | 'overdue' | 'cancelled';

export interface Invoice extends BaseEntity {
  invoice_number: string;
  contract_id: number;
  room_id: number;
  tenant_id: number;
  invoice_date: string;
  due_date: string;
  month: number;
  year: number;
  room_charge: number;
  electricity_charge: number;
  water_charge: number;
  internet_charge: number;
  parking_charge: number;
  cleaning_charge: number;
  other_charges: number;
  other_charges_description?: string;
  late_fee: number;
  discount: number;
  total_amount: number;
  status: InvoiceStatus;
  notes?: string;
  created_by?: number;
  
  // Relations
  contract?: RentalContract;
  room?: Room;
  tenant?: Tenant;
  payments?: Payment[];
}

export interface Payment {
  id: number;
  invoice_id: number;
  payment_date: string;
  amount: number;
  payment_method: 'cash' | 'bank_transfer' | 'credit_card' | 'e_wallet';
  transaction_id?: string;
  receipt_number?: string;
  notes?: string;
  recorded_by?: number;
  created_at: string;
}

export interface UtilityReading {
  id: number;
  room_id: number;
  utility_type: 'electricity' | 'water';
  reading_date: string;
  previous_reading: number;
  current_reading: number;
  usage_amount: number;
  unit_price: number;
  total_amount: number;
  notes?: string;
}

export interface CreateInvoiceDto {
  contract_id: number;
  room_id: number;
  tenant_id: number;
  month: number;
  year: number;
  room_charge: number;
  electricity_charge?: number;
  water_charge?: number;
  internet_charge?: number;
  parking_charge?: number;
  cleaning_charge?: number;
  other_charges?: number;
  other_charges_description?: string;
  late_fee?: number;
  discount?: number;
  notes?: string;
}

export interface UpdateInvoiceDto extends Partial<CreateInvoiceDto> {
  status?: InvoiceStatus;
}

export interface InvoiceFilterParams {
  search?: string;
  status?: InvoiceStatus;
  month?: number;
  year?: number;
  room_id?: number;
  tenant_id?: number;
  from_date?: string;
  to_date?: string;
  page?: number;
  limit?: number;
}