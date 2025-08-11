// src/services/tenantService.ts
import api from './api';
import { Tenant } from '@/types';

// Helper function để clean params
const cleanParams = (params: any): any => {
  if (!params) return {};
  
  const cleaned: any = {};
  for (const key in params) {
    if (params[key] !== undefined && params[key] !== '') {
      cleaned[key] = params[key];
    }
  }
  return cleaned;
};

// Helper để map frontend fields sang database fields
const mapToDbFields = (data: any): any => {
  const mapped: any = {};
  
  // Map các field tương ứng
  const fieldMapping: any = {
    address: 'permanent_address',  // Frontend dùng address, DB dùng permanent_address
    status: 'is_active',  // Frontend dùng status, DB dùng is_active
  };
  
  Object.keys(data).forEach(key => {
    const dbField = fieldMapping[key] || key;
    if (data[key] !== undefined && data[key] !== '') {
      // Convert status sang is_active boolean
      if (key === 'status') {
        mapped.is_active = data[key] === 'active';
      } else {
        mapped[dbField] = data[key];
      }
    } else if (data[key] === '') {
      mapped[dbField] = null;
    }
  });
  
  return mapped;
};

export const tenantService = {
  async getAllTenants(params?: any): Promise<any> {
    try {
      const cleanedParams = params ? cleanParams(params) : {};
      
      // Convert status filter sang is_active
      if (cleanedParams.status) {
        if (cleanedParams.status === 'active') {
          cleanedParams.is_active = true;
        } else if (cleanedParams.status === 'inactive') {
          cleanedParams.is_active = false;
        }
        delete cleanedParams.status;
      }
      
      const response = await api.get('/tenants', { params: cleanedParams });
      return response.data;
    } catch (error) {
      console.error('Error in getAllTenants:', error);
      throw error;
    }
  },

  async getTenantById(id: number): Promise<Tenant> {
    try {
      const response = await api.get(`/tenants/${id}`);
      return response.data.data || response.data;
    } catch (error) {
      console.error('Error in getTenantById:', error);
      throw error;
    }
  },

  async createTenant(tenantData: any): Promise<any> {
    try {
      // Map fields và clean data
      const mappedData = mapToDbFields(tenantData);
      
      // Remove fields không có trong database
      delete mappedData.room_id;  // Này handle qua contract
      delete mappedData.notes;  // Không có trong tenants table
      delete mappedData.status;
      delete mappedData.checkin_date;
      delete mappedData.checkout_date;
      
      const response = await api.post('/tenants', mappedData);
      return response.data;
    } catch (error) {
      console.error('Error in createTenant:', error);
      throw error;
    }
  },

  async updateTenant(id: number, tenantData: any): Promise<any> {
    try {
      // Map fields và clean data
      const mappedData = mapToDbFields(tenantData);
      
      // Remove fields không có trong database
      delete mappedData.room_id;
      delete mappedData.notes;
      delete mappedData.status;
      delete mappedData.checkin_date;
      delete mappedData.checkout_date;
      
      const response = await api.put(`/tenants/${id}`, mappedData);
      return response.data;
    } catch (error) {
      console.error('Error in updateTenant:', error);
      throw error;
    }
  },

  async deleteTenant(id: number): Promise<void> {
    try {
      await api.delete(`/tenants/${id}`);
    } catch (error) {
      console.error('Error in deleteTenant:', error);
      throw error;
    }
  },
};