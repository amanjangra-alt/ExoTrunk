/**
 * ExoTrunk Hooks Tests
 * Unit tests for custom React hooks
 */

import { renderHook, act } from '@testing-library/react';
import { useModal } from '../shared/hooks/useModal';
import { useFetch } from '../shared/hooks/useFetch';

// ============================================
// useModal Hook Tests
// ============================================

describe('useModal', () => {
    test('initializes with closed state', () => {
        const { result } = renderHook(() => useModal());
        
        expect(result.current.visible).toBe(false);
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe(null);
        expect(result.current.type).toBe(null);
        expect(result.current.data).toBe(null);
    });

    test('opens modal with type and data', () => {
        const { result } = renderHook(() => useModal());
        
        act(() => {
            result.current.open('attach', { phone_number: '12345' });
        });
        
        expect(result.current.visible).toBe(true);
        expect(result.current.type).toBe('attach');
        expect(result.current.data).toEqual({ phone_number: '12345' });
    });

    test('closes modal and resets state', () => {
        const { result } = renderHook(() => useModal());
        
        act(() => {
            result.current.open('attach', { phone_number: '12345' });
        });
        
        act(() => {
            result.current.close();
        });
        
        expect(result.current.visible).toBe(false);
        expect(result.current.type).toBe(null);
        expect(result.current.data).toBe(null);
        expect(result.current.error).toBe(null);
    });

    test('sets loading state', () => {
        const { result } = renderHook(() => useModal());
        
        act(() => {
            result.current.open('attach');
            result.current.setLoading(true);
        });
        
        expect(result.current.loading).toBe(true);
        
        act(() => {
            result.current.setLoading(false);
        });
        
        expect(result.current.loading).toBe(false);
    });

    test('sets error state', () => {
        const { result } = renderHook(() => useModal());
        
        act(() => {
            result.current.open('attach');
            result.current.setError('Something went wrong');
        });
        
        expect(result.current.error).toBe('Something went wrong');
    });

    test('updates data state', () => {
        const { result } = renderHook(() => useModal());
        
        act(() => {
            result.current.open('attach', { phone_number: '12345' });
        });
        
        act(() => {
            result.current.setData({ phone_number: '67890', mode: 'pstn' });
        });
        
        expect(result.current.data).toEqual({ phone_number: '67890', mode: 'pstn' });
    });

    test('clears error on close', () => {
        const { result } = renderHook(() => useModal());
        
        act(() => {
            result.current.open('attach');
            result.current.setError('Error message');
        });
        
        act(() => {
            result.current.close();
        });
        
        expect(result.current.error).toBe(null);
    });
});

// ============================================
// useFetch Hook Tests
// ============================================

describe('useFetch', () => {
    test('initializes with loading state', () => {
        const mockFn = jest.fn().mockResolvedValue({ data: 'test' });
        const { result } = renderHook(() => useFetch(mockFn));
        
        expect(result.current.loading).toBe(true);
        expect(result.current.data).toBe(null);
        expect(result.current.error).toBe(null);
    });

    test('fetches data successfully', async () => {
        const mockData = { id: 1, name: 'Test Trunk' };
        const mockFn = jest.fn().mockResolvedValue(mockData);
        
        const { result, waitForNextUpdate } = renderHook(() => useFetch(mockFn));
        
        await waitForNextUpdate();
        
        expect(result.current.loading).toBe(false);
        expect(result.current.data).toEqual(mockData);
        expect(result.current.error).toBe(null);
    });

    test('handles fetch error', async () => {
        const mockError = new Error('Network error');
        const mockFn = jest.fn().mockRejectedValue(mockError);
        
        const { result, waitForNextUpdate } = renderHook(() => useFetch(mockFn));
        
        await waitForNextUpdate();
        
        expect(result.current.loading).toBe(false);
        expect(result.current.data).toBe(null);
        expect(result.current.error).toBe('Network error');
    });

    test('refetches data on refetch call', async () => {
        let callCount = 0;
        const mockFn = jest.fn().mockImplementation(() => {
            callCount++;
            return Promise.resolve({ count: callCount });
        });
        
        const { result, waitForNextUpdate } = renderHook(() => useFetch(mockFn));
        
        await waitForNextUpdate();
        expect(result.current.data).toEqual({ count: 1 });
        
        await act(async () => {
            await result.current.refetch();
        });
        
        expect(result.current.data).toEqual({ count: 2 });
        expect(mockFn).toHaveBeenCalledTimes(2);
    });

    test('re-fetches when dependencies change', async () => {
        const mockFn = jest.fn().mockResolvedValue({ data: 'test' });
        let dependency = 'dep1';
        
        const { result, rerender, waitForNextUpdate } = renderHook(
            ({ dep }) => useFetch(mockFn, [dep]),
            { initialProps: { dep: dependency } }
        );
        
        await waitForNextUpdate();
        expect(mockFn).toHaveBeenCalledTimes(1);
        
        rerender({ dep: 'dep2' });
        await waitForNextUpdate();
        
        expect(mockFn).toHaveBeenCalledTimes(2);
    });
});

