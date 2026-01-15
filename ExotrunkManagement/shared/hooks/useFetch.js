import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for data fetching with loading and error states
 * 
 * @param {function} fetchFn - Async function to fetch data
 * @param {Array} deps - Dependencies to trigger refetch
 * @param {Object} options - Additional options { immediate: true, onSuccess, onError }
 * @returns {Object} Data, loading, error states and refetch function
 */
const useFetch = (fetchFn, deps = [], options = {}) => {
    const { immediate = true, onSuccess, onError } = options;
    
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(immediate);
    const [error, setError] = useState(null);

    const fetch = useCallback(async (...args) => {
        setLoading(true);
        setError(null);
        try {
            const result = await fetchFn(...args);
            setData(result);
            onSuccess?.(result);
            return result;
        } catch (err) {
            const errorMsg = err.response?.data?.message || err.message || 'Failed to fetch data';
            setError(errorMsg);
            onError?.(err);
            return null;
        } finally {
            setLoading(false);
        }
    }, [fetchFn, onSuccess, onError]);

    useEffect(() => {
        if (immediate) {
            fetch();
        }
    }, deps); // eslint-disable-line react-hooks/exhaustive-deps

    return {
        data,
        loading,
        error,
        refetch: fetch,
        setData,
        clearError: () => setError(null),
    };
};

export default useFetch;

