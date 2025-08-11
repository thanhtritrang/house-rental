// src/services/contractService.ts
import api from './api';
import { RentalContract, CreateContractDto, UpdateContractDto } from '@/types/tenant.types';

export const contractService = {
  // Lấy danh sách hợp đồng
  async getAllContracts(params?: any): Promise<any> {
    try {
      const response = await api.get('/contracts', { params });
      return response.data;
    } catch (error) {
      console.error('Error in getAllContracts:', error);
      throw error;
    }
  },

  // Lấy chi tiết hợp đồng
  async getContractById(id: number): Promise<RentalContract> {
    try {
      const response = await api.get(`/contracts/${id}`);
      return response.data.data || response.data;
    } catch (error) {
      console.error('Error in getContractById:', error);
      throw error;
    }
  },

  // Tạo hợp đồng mới
  async createContract(data: CreateContractDto): Promise<any> {
    try {
      const response = await api.post('/contracts', data);
      return response.data;
    } catch (error) {
      console.error('Error in createContract:', error);
      throw error;
    }
  },

  // Cập nhật hợp đồng
  async updateContract(id: number, data: UpdateContractDto): Promise<any> {
    try {
      const response = await api.put(`/contracts/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('Error in updateContract:', error);
      throw error;
    }
  },

  // Cập nhật trạng thái hợp đồng
  async updateContractStatus(id: number, status: string): Promise<any> {
    try {
      const response = await api.patch(`/contracts/${id}/status`, { status });
      return response.data;
    } catch (error) {
      console.error('Error in updateContractStatus:', error);
      throw error;
    }
  },

  // Gia hạn hợp đồng
  async renewContract(id: number, data: { end_date: string; monthly_rent?: number }): Promise<any> {
    try {
      const response = await api.post(`/contracts/${id}/renew`, data);
      return response.data;
    } catch (error) {
      console.error('Error in renewContract:', error);
      throw error;
    }
  },

  // Kết thúc hợp đồng
  async terminateContract(id: number, data: { termination_date: string; reason?: string }): Promise<any> {
    try {
      const response = await api.post(`/contracts/${id}/terminate`, data);
      return response.data;
    } catch (error) {
      console.error('Error in terminateContract:', error);
      throw error;
    }
  },

  // Xóa hợp đồng
  async deleteContract(id: number): Promise<void> {
    try {
      await api.delete(`/contracts/${id}`);
    } catch (error) {
      console.error('Error in deleteContract:', error);
      throw error;
    }
  },
};