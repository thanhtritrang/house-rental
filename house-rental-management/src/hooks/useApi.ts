// src/hooks/useApi.ts - Custom hook for API calls with loading state
import { useState, useCallback } from 'react';
import { message } from 'antd';

interface UseApiOptions {
  showError?: boolean;
  showSuccess?: boolean;
  successMessage?: string;
  errorMessage?: string;
}

export function useApi<T = any>(
  apiFunction: (...args: any[]) => Promise<T>,
  options: UseApiOptions = {}
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const {
    showError = true,
    showSuccess = false,
    successMessage = 'Thành công!',
    errorMessage = 'Đã xảy ra lỗi!',
  } = options;

  const execute = useCallback(
    async (...args: any[]) => {
      try {
        setLoading(true);
        setError(null);
        const result = await apiFunction(...args);
        setData(result);
        
        if (showSuccess) {
          message.success(successMessage);
        }
        
        return result;
      } catch (err: any) {
        setError(err);
        
        if (showError) {
          message.error(err.response?.data?.message || errorMessage);
        }
        
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [apiFunction, showError, showSuccess, successMessage, errorMessage]
  );

  return {
    data,
    loading,
    error,
    execute,
    setData,
  };
}
