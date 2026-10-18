// src/hooks/useApi.ts
import { useCallback, useState } from 'react';
import client from '../api/client';

// Type define karein
type ApiResponse = any; 

const useApi = () => {
  const [data, setData] = useState<ApiResponse>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const request = useCallback(async (method: string, url: string, payload: any = null) => {
    setLoading(true);
    setError(null);
    try {
      const response = await client({ method, url, data: payload });
      setData(response.data);
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, request };
};

export default useApi;