// src/services/dashboardService.ts - Dashboard Service
import api from './api';
import { DashboardStatistics } from '@/types';

export const dashboardService = {
  async getStatistics(): Promise<DashboardStatistics> {
    const response = await api.get('/dashboard/statistics');
    return response.data.data;
  },

  async getRevenueData(params?: { period?: string; year?: number }): Promise<any> {
    const response = await api.get('/dashboard/revenue', { params });
    return response.data.data;
  },

  async getRecentActivities(limit?: number): Promise<any> {
    const response = await api.get('/dashboard/recent-activities', {
      params: { limit: limit || 10 },
    });
    return response.data.data;
  },

  async getOccupancyStats(): Promise<any> {
    const response = await api.get('/dashboard/occupancy');
    return response.data.data;
  },

  async getFinancialSummary(month?: number, year?: number): Promise<any> {
    const response = await api.get('/dashboard/financial-summary', {
      params: { month, year },
    });
    return response.data.data;
  },
};