// src/services/roomService.ts - Room Management Service
import api from './api';
import { Room, ApiResponse, PaginationParams } from '@/types';

export const roomService = {
  async getAllRooms(params?: any): Promise<any> {
    const response = await api.get('/rooms', { params });
    return response.data;
  },

  async getAvailableRooms(): Promise<Room[]> {
    const response = await api.get('/rooms/available');
    return response.data.data;
  },

  async getRoomById(id: number): Promise<Room> {
    const response = await api.get(`/rooms/${id}`);
    return response.data.data;
  },

  async createRoom(roomData: any): Promise<any> {
    const response = await api.post('/rooms', roomData);
    return response.data;
  },

  async updateRoom(id: number, roomData: any): Promise<any> {
    const response = await api.put(`/rooms/${id}`, roomData);
    return response.data;
  },

  async updateRoomStatus(id: number, status: string): Promise<any> {
    const response = await api.patch(`/rooms/${id}/status`, { status });
    return response.data;
  },

  async deleteRoom(id: number): Promise<void> {
    await api.delete(`/rooms/${id}`);
  },

  async getRoomStatistics(): Promise<any> {
    const response = await api.get('/rooms/statistics');
    return response.data.data;
  },
};
