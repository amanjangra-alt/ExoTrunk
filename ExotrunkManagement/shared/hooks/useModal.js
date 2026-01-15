import { useState, useCallback } from 'react';

/**
 * Custom hook for managing modal state
 * Provides a unified way to handle modals with loading and error states
 * 
 * @returns {Object} Modal state and control functions
 */
const useModal = () => {
    const [state, setState] = useState({
        type: null,
        visible: false,
        loading: false,
        error: null,
        data: {},
    });

    /**
     * Open a modal with optional initial data
     */
    const open = useCallback((type, data = {}) => {
        setState({
            type,
            visible: true,
            loading: false,
            error: null,
            data,
        });
    }, []);

    /**
     * Close the modal and reset state
     */
    const close = useCallback(() => {
        setState({
            type: null,
            visible: false,
            loading: false,
            error: null,
            data: {},
        });
    }, []);

    /**
     * Set loading state
     */
    const setLoading = useCallback((loading) => {
        setState(prev => ({ ...prev, loading }));
    }, []);

    /**
     * Set error state (also clears loading)
     */
    const setError = useCallback((error) => {
        setState(prev => ({ ...prev, error, loading: false }));
    }, []);

    /**
     * Update modal data (merge with existing)
     */
    const updateData = useCallback((data) => {
        setState(prev => ({ 
            ...prev, 
            data: typeof data === 'function' ? data(prev.data) : { ...prev.data, ...data }
        }));
    }, []);

    /**
     * Set a single data field
     */
    const setField = useCallback((field, value) => {
        setState(prev => ({ 
            ...prev, 
            data: { ...prev.data, [field]: value }
        }));
    }, []);

    /**
     * Check if specific modal type is open
     */
    const isOpen = useCallback((type) => state.type === type && state.visible, [state.type, state.visible]);

    return {
        // State
        modal: state,
        type: state.type,
        visible: state.visible,
        loading: state.loading,
        error: state.error,
        data: state.data,
        
        // Actions
        open,
        close,
        setLoading,
        setError,
        updateData,
        setField,
        isOpen,
    };
};

export default useModal;

