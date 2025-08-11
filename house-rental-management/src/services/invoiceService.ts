// // src/services/invoiceService.ts - Invoice Management Service
// import api from './api';
// import { Invoice } from '@/types';

// export const invoiceService = {
//   async getAllInvoices(params?: any): Promise<any> {
//     const response = await api.get('/invoices', { params });
//     return response.data;
//   },

//   async getInvoiceById(id: number): Promise<Invoice> {
//     const response = await api.get(`/invoices/${id}`);
//     return response.data.data;
//   },

//   async createInvoice(invoiceData: any): Promise<any> {
//     const response = await api.post('/invoices', invoiceData);
//     return response.data;
//   },

//   async generateMonthlyInvoices(data: { month: number; year: number }): Promise<any> {
//     const response = await api.post('/invoices/generate-monthly', data);
//     return response.data;
//   },

//   async updateInvoice(id: number, invoiceData: any): Promise<any> {
//     const response = await api.put(`/invoices/${id}`, invoiceData);
//     return response.data;
//   },

//   async updateInvoiceStatus(id: number, status: string): Promise<any> {
//     const response = await api.patch(`/invoices/${id}/status`, { status });
//     return response.data;
//   },
// };

// src/services/invoiceService.ts
import api from './api';
import { Invoice, CreateInvoiceDto, UpdateInvoiceDto, Payment, UtilityReading } from '@/types/invoice.types';

export const invoiceService = {
  // Get all invoices with filters
  async getAllInvoices(params?: any): Promise<any> {
    try {
      const response = await api.get('/invoices', { params });
      return response.data;
    } catch (error) {
      console.error('Error in getAllInvoices:', error);
      throw error;
    }
  },

  // Get invoice by ID
  async getInvoiceById(id: number): Promise<Invoice> {
    try {
      const response = await api.get(`/invoices/${id}`);
      return response.data.data || response.data;
    } catch (error) {
      console.error('Error in getInvoiceById:', error);
      throw error;
    }
  },

  // Create new invoice
  async createInvoice(data: CreateInvoiceDto): Promise<any> {
    try {
      const response = await api.post('/invoices', data);
      return response.data;
    } catch (error) {
      console.error('Error in createInvoice:', error);
      throw error;
    }
  },

  // Update invoice
  async updateInvoice(id: number, data: UpdateInvoiceDto): Promise<any> {
    try {
      const response = await api.put(`/invoices/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('Error in updateInvoice:', error);
      throw error;
    }
  },

  // Update invoice status
  async updateInvoiceStatus(id: number, status: string): Promise<any> {
    try {
      const response = await api.patch(`/invoices/${id}/status`, { status });
      return response.data;
    } catch (error) {
      console.error('Error in updateInvoiceStatus:', error);
      throw error;
    }
  },

  // Delete invoice
  async deleteInvoice(id: number): Promise<void> {
    try {
      await api.delete(`/invoices/${id}`);
    } catch (error) {
      console.error('Error in deleteInvoice:', error);
      throw error;
    }
  },

  // Generate monthly invoices for all active contracts
  async generateMonthlyInvoices(month: number, year: number): Promise<any> {
    try {
      const response = await api.post('/invoices/generate-monthly', { month, year });
      return response.data;
    } catch (error) {
      console.error('Error in generateMonthlyInvoices:', error);
      throw error;
    }
  },

  // Get utility readings for invoice
  async getUtilityReadings(roomId: number, month: number, year: number): Promise<UtilityReading[]> {
    try {
      const response = await api.get(`/utility-readings`, {
        params: { room_id: roomId, month, year }
      });
      return response.data.data || response.data;
    } catch (error) {
      console.error('Error in getUtilityReadings:', error);
      throw error;
    }
  },

  // Add payment to invoice
  async addPayment(invoiceId: number, payment: Partial<Payment>): Promise<any> {
    try {
      const response = await api.post(`/invoices/${invoiceId}/payments`, payment);
      return response.data;
    } catch (error) {
      console.error('Error in addPayment:', error);
      throw error;
    }
  },

  // Send invoice email
  async sendInvoiceEmail(id: number): Promise<any> {
    try {
      const response = await api.post(`/invoices/${id}/send-email`);
      return response.data;
    } catch (error) {
      console.error('Error in sendInvoiceEmail:', error);
      throw error;
    }
  },

  // Export invoice to PDF
  async exportToPDF(id: number): Promise<Blob> {
    try {
      const response = await api.get(`/invoices/${id}/export-pdf`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error in exportToPDF:', error);
      throw error;
    }
  },
};