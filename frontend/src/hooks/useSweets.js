import { useState, useEffect, useCallback } from 'react';
import sweetshopAPI from '../api/sweetshopAPI';

const useSweets = (searchParams = {}) => {
  const [sweets, setSweets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSweets = useCallback(async (params) => {
    setLoading(true);
    setError(null);
    try {

      const validParams = Object.fromEntries(
        Object.entries(params).filter(([_, v]) => v !== null && v !== '' && v !== undefined)
      );
      const response = await sweetshopAPI.get('/sweets', {
        params: validParams, 
      });
      setSweets(response.data);
    } catch (err) {
      console.error('Error fetching sweets:', err);
      setError('Failed to load inventory. Check server status.');
    } finally {
      setLoading(false);
    }
  }, []); 

  useEffect(() => {
    fetchSweets(searchParams);
  }, [fetchSweets, searchParams]);
  

  const handlePurchase = async (id) => {
    try {
      const response = await sweetshopAPI.post(`/sweets/${id}/purchase`);
      
      setSweets(prevSweets => 
        prevSweets.map(s => 
          s._id === id ? response.data : s
        )
      );
      return { success: true, message: 'Purchase successful!' };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to complete purchase.';
      return { success: false, message };
    }
  };

  const handleAction = async (method, url, data = null) => {
    try {
        const response = await sweetshopAPI({ method, url, data });
        fetchSweets(searchParams);
        return { success: true, data: response.data };
    } catch (err) {
        const message = err.response?.data?.message || `Action failed.`;
        return { success: false, message };
    }
  };
  
  const handleDelete = async (id) => handleAction('delete', `/sweets/${id}`);
  const handleRestock = async (id, amount) => handleAction('post', `/sweets/${id}/restock`, { restockAmount: amount });
  
  const refetch = () => fetchSweets(searchParams);


  return {
    sweets,
    loading,
    error,
    refetch,
    handlePurchase,
    handleDelete,
    handleRestock,
  };
};

export default useSweets;