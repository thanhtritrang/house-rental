// src/types/payment.types.ts
import { BaseEntity } from './common.types';
import { Invoice } from './invoice.types';

export type PaymentMethod = 'cash' | 'bank_transfer' | 'credit_card' | 'e_wallet';

export interface Payment extends BaseEntity {
  invoiceId: number;
  paymentDate: string;
  amount: number;
  paymentMethod: PaymentMethod;
  transactionId?: string;
  receiptNumber?: string;
  notes?: string;
  recordedBy: number;
  // Relations
  invoice?: Invoice;
}

export interface CreatePaymentDto {
  invoiceId: number;
  amount: number;
  paymentMethod: PaymentMethod;
  transactionId?: string;
  notes?: string;
}